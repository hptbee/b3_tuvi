#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 21 Workstream F:
 *   - `wave21-advanced-classical-dossiers.v1.json`
 *   - `README.md`
 *
 * Zero external npm dependencies (runs cleanly on clean worktrees).
 * Verifies LF endings, path hygiene, markdown links, canonical `packageSha256`,
 * all 14 `proofReceiptSha256` digests, strict INERT/WITHHELD/AI_NO_DECISION locks,
 * 42 pinned Wikisource spans, explicit NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION tags,
 * live `validateTreeV3Ext` across all 15 AST trees, live `castLocalChart` + `convertB3`
 * `COMPUTED` verification across all 24 witnesses, and live mathematical proofs.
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
import { LAI_NHAN_BRANCH_BY_STEM, NHAT_LUC_CONG_TONG_RELATIONS } from '../../../../backend/private/phiTinh/palaceStemsAndLaiNhan.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const DOSSIERS_JSON_PATH = path.join(PKG_DIR, 'wave21-advanced-classical-dossiers.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

const EXPECTED_TOPIC_IDS = Object.freeze(
  Array.from({ length: 14 }, (_, i) => `WF21-${String(i + 1).padStart(2, '0')}`),
);
const EXPECTED_NO_MING_IDS = Object.freeze(['WF21-07', 'WF21-08', 'WF21-10', 'WF21-13', 'WF21-14']);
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

function collectAstEntries(obj, prefix = '$', out = []) {
  if (!obj || typeof obj !== 'object') return out;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => collectAstEntries(el, `${prefix}[${idx}]`, out));
    return out;
  }
  for (const [k, v] of Object.entries(obj)) {
    assertCondition(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    if (k === 'ast' && v && typeof v === 'object') {
      out.push({ path: `${prefix}.ast`, ast: v });
    } else {
      collectAstEntries(v, `${prefix}.${k}`, out);
    }
  }
  return out;
}

export function verifyWave21AdvancedDossiers() {
  const trackedFiles = [__filename, DOSSIERS_JSON_PATH, README_PATH];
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

  const doc = JSON.parse(fs.readFileSync(DOSSIERS_JSON_PATH, 'utf8'));
  const { packageSha256, ...rest } = doc;
  assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, 'Missing packageSha256');
  assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), 'packageSha256 mismatch');

  assertGovernanceLocks(doc, 'root');
  assertGovernanceLocks(doc.governance, 'root.governance');

  assertCondition(Array.isArray(doc.topics14) && doc.topics14.length === 14, 'Expected exactly 14 topics');
  const actualIds = doc.topics14.map((t) => t.topicId);
  assertCondition(JSON.stringify(actualIds) === JSON.stringify(EXPECTED_TOPIC_IDS), `Unexpected topicIds: ${JSON.stringify(actualIds)}`);

  let passagesChecked = 0;
  let astTreesValidated = 0;
  let witnessesVerified = 0;
  const noMingIds = [];

  for (const t of doc.topics14) {
    assertGovernanceLocks(t.governanceLocks, `${t.topicId}.governanceLocks`);
    assertCondition(CANONICAL_7_SET.has(t.evidenceOutcome) && t.evidenceOutcome !== 'EVIDENCE_READY', `${t.topicId} invalid evidenceOutcome`);

    const clone = structuredClone(t);
    const recorded = clone.proofReceiptSha256;
    delete clone.proofReceiptSha256;
    assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `${t.topicId} proofReceiptSha256 mismatch`);

    if (t.primaryTextStatus === 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION') {
      noMingIds.push(t.topicId);
      assertCondition(t.schoolAttribution?.epistemicClass === 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION', `${t.topicId} epistemicClass mismatch`);
    }

    assertCondition(Array.isArray(t.classicalPrimaryPassages) && t.classicalPrimaryPassages.length >= 1, `${t.topicId} missing passages`);
    for (const p of t.classicalPrimaryPassages) {
      passagesChecked += 1;
      assertCondition(typeof p.verbatimZh === 'string' && p.verbatimZh.trim().length > 0, `${t.topicId} empty verbatimZh`);
      assertCondition(!p.verbatimZh.startsWith('\n') && !p.verbatimZh.endsWith('\n'), `${t.topicId} leading/trailing newline in verbatimZh`);
      assertCondition(sha256Lf(p.verbatimZh) === p.verbatimSha256Lf, `${t.topicId} passage SHA-256 mismatch`);
      assertCondition(Number.isInteger(p.revid) && p.revid > 0, `${t.topicId} missing Wikisource revid`);
    }

    const astEntries = collectAstEntries(t.semanticPredicateSpecification, t.topicId);
    for (const entry of astEntries) {
      const v = validateTreeV3Ext(entry.ast);
      assertCondition(v.valid === true, `Invalid AST at ${entry.path}: ${JSON.stringify(v.errors)}`);
      astTreesValidated += 1;
    }

    assertCondition(Array.isArray(t.liveEngineCastWitnesses) && t.liveEngineCastWitnesses.length >= 1, `${t.topicId} missing live witnesses`);
    for (const w of t.liveEngineCastWitnesses) {
      witnessesVerified += 1;
      assertCondition(w.castSource === 'ENGINE_CAST', `${t.topicId} ${w.role} castSource must be ENGINE_CAST`);
      const val = validateChartInput(w.input);
      assertCondition(val.ok === true, `${t.topicId} ${w.role} invalid chart input`);
      const conv = convertB3({ day: val.value.day, month: val.value.month, year: val.value.year });
      assertCondition(conv.ok === true && conv.calendar.certainty === 'COMPUTED', `${t.topicId} ${w.role} non-COMPUTED`);
      assertCondition(isB3LunarYearUncertain(val.value) === false, `${t.topicId} ${w.role} lunar-year uncertain`);

      const cast = castLocalChart(val.value);
      const ch = cast.normalizedChart;
      assertCondition(ch.ok === true, `${t.topicId} ${w.role} castLocalChart failed`);
      const menh = ch.palaces.find((p) => p.functionId === 'menh');
      const than = ch.palaces.find((p) => p.isThan);
      assertCondition(menh.branchId === w.menh.branchId && menh.branchName === w.menh.branchName, `${t.topicId} ${w.role} menh mismatch`);
      assertCondition(menh.daiHan === w.menh.daiHanStartAge, `${t.topicId} ${w.role} daiHanStartAge mismatch`);
      assertCondition(JSON.stringify(menh.stars.map((s) => s.starId)) === JSON.stringify(w.menh.starsInPalace), `${t.topicId} ${w.role} menh stars mismatch`);
      assertCondition(than.functionId === w.than.functionId && than.branchId === w.than.branchId, `${t.topicId} ${w.role} than mismatch`);
    }
  }

  assertCondition(
    JSON.stringify(noMingIds) === JSON.stringify(EXPECTED_NO_MING_IDS),
    `Expected NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION on ${JSON.stringify(EXPECTED_NO_MING_IDS)}, got ${JSON.stringify(noMingIds)}`,
  );

  // Live mathematical invariant checks
  // 1) 0/12 mutual TPTC exclusion between Thien Tuong (Phu+4) and That Sat (Phu+6) when anchored at either star
  //    (while co-occurring 12/12 inside Thien Phu's and Pha Quan's TPTCs), plus 0/12 Loc Ton + Kinh/Da co-TPTC
  const tri4 = (b) => new Set([b, ((b - 1 + 4) % 12) + 1, ((b - 1 + 8) % 12) + 1, ((b - 1 + 6) % 12) + 1]);
  let tuongInSatTptcHits = 0;
  let satInTuongTptcHits = 0;
  let phuCoHits = 0;
  let phaCoHits = 0;
  let locKinhDaCoHits = 0;
  for (let b = 1; b <= 12; b += 1) {
    const phu = b;
    const tuong = ((phu - 1 + 4) % 12) + 1;
    const sat = ((phu - 1 + 6) % 12) + 1;
    const pha = ((phu - 1 + 10) % 12) + 1;
    if (tri4(sat).has(tuong)) tuongInSatTptcHits += 1;
    if (tri4(tuong).has(sat)) satInTuongTptcHits += 1;
    if (tri4(phu).has(tuong) && tri4(phu).has(sat)) phuCoHits += 1;
    if (tri4(pha).has(tuong) && tri4(pha).has(sat)) phaCoHits += 1;

    const tptc = tri4(b);
    const kinh = (b % 12) + 1;
    const da = ((b - 2 + 12) % 12) + 1;
    if (tptc.has(kinh) || tptc.has(da)) locKinhDaCoHits += 1;
  }
  assertCondition(
    tuongInSatTptcHits === 0 && satInTuongTptcHits === 0 && phuCoHits === 12 && phaCoHits === 12 && locKinhDaCoHits === 0,
    'Mathematical TPTC exclusion invariant failed',
  );

  // 2) 120-state Lai Nhan bijection excluding Ti(1)/Suu(2)
  assertCondition(LAI_NHAN_BRANCH_BY_STEM.every((b) => b >= 3 && b <= 12) && new Set(LAI_NHAN_BRANCH_BY_STEM).size === 10, 'Lai Nhan bijection invariant failed');
  assertCondition(NHAT_LUC_CONG_TONG_RELATIONS.menh.counterClockwise6thFunctionId === 'tat_ach', 'Nhat Luc Cong Tong Menh-Tat invariant failed');

  const readme = fs.readFileSync(README_PATH, 'utf8');
  assertCondition(readme.includes(packageSha256), 'README.md must pin exact packageSha256');
  for (let i = 1; i <= 5; i += 1) {
    assertCondition(readme.includes(`Handoff Point ${i}`), `README.md missing Handoff Point ${i}`);
  }

  return {
    packageSha256,
    topicsCount: doc.topics14.length,
    passagesChecked,
    astTreesValidated,
    witnessesVerified,
    noMingIds,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave21AdvancedDossiers();
  console.log(
    `PASS Wave 21 Workstream F check: ${res.topicsCount}/14 topics, ${res.passagesChecked} passages, `
    + `${res.astTreesValidated} valid ASTs, ${res.witnessesVerified} live COMPUTED witnesses, `
    + `${res.noMingIds.length} NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION records (sha=${res.packageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
