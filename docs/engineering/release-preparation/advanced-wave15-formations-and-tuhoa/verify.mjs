#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 15 PR 2:
 *   - `trung-chau-15-missing-formations-handoff.v1.json` (Workstream C)
 *   - `cross-school-tuhoa-primary-evidence-dossier.v1.json` (Workstream D)
 *
 * Verifies LF-only endings, zero local absolute path leaks across all JSON/MD files,
 * zero broken relative markdown links, canonical `packageSha256` self-digests, strict
 * WITHHELD/UNRESOLVED/AI_NO_DECISION locks, `review-b.json` 62-char dropped `"fd"` bug,
 * all 64 WS-C classical source spans, live re-casting of ALL 60 WS-C real-chart ENGINE_CAST
 * witnesses, all 36 WS-D primary source spans, runtime Tứ Hóa pins, and 40/40 Khâm Thiên parity.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { profileSetIdentity } from '../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';
import { createChartCastCache } from '../../../../scripts/release/preflight-supporting-batches.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const FORMATIONS_JSON_PATH = path.join(PKG_DIR, 'trung-chau-15-missing-formations-handoff.v1.json');
export const TUHOA_JSON_PATH = path.join(PKG_DIR, 'cross-school-tuhoa-primary-evidence-dossier.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const FORMATIONS_MD_PATH = path.join(PKG_DIR, 'TRUNG_CHAU_15_MISSING_FORMATIONS_HANDOFF.md');
export const TUHOA_MD_PATH = path.join(PKG_DIR, 'CROSS_SCHOOL_TUHOA_PRIMARY_EVIDENCE_DOSSIER.md');

const EXPECTED_15_COMBOS = Object.freeze([
  'combo_17', 'combo_21', 'combo_23', 'combo_31', 'combo_35',
  'combo_37', 'combo_41', 'combo_42', 'combo_45', 'combo_46',
  'combo_47', 'combo_50', 'combo_51', 'combo_52', 'combo_62',
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

export function verifyWave15FormationsAndTuHoa({ chartCache = null } = {}) {
  const trackedFiles = [
    __filename,
    FORMATIONS_JSON_PATH,
    TUHOA_JSON_PATH,
    README_PATH,
    FORMATIONS_MD_PATH,
    TUHOA_MD_PATH,
  ];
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

  for (const md of [README_PATH, FORMATIONS_MD_PATH, TUHOA_MD_PATH]) {
    const broken = checkMarkdownFile(md, REPO_ROOT);
    assertCondition(broken.length === 0, `Broken markdown links in ${path.basename(md)}: ${JSON.stringify(broken)}`);
  }

  const formDoc = JSON.parse(fs.readFileSync(FORMATIONS_JSON_PATH, 'utf8'));
  const tuhoaDoc = JSON.parse(fs.readFileSync(TUHOA_JSON_PATH, 'utf8'));

  for (const [label, doc] of [
    ['formDoc', formDoc],
    ['tuhoaDoc', tuhoaDoc],
  ]) {
    const { packageSha256, ...rest } = doc;
    assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, `${label} missing packageSha256`);
    assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), `${label} packageSha256 mismatch`);
    const g = doc.governance;
    assertCondition(g.publication === 'WITHHELD', `${label} publication must stay WITHHELD`);
    assertCondition(g.editorialRelease === 'WITHHELD', `${label} editorialRelease must stay WITHHELD`);
    assertCondition(g.registeredInV3Release === false, `${label} registeredInV3Release must stay false`);
    assertCondition(g.interpretationAllowed === false, `${label} interpretationAllowed must stay false`);
    assertCondition(g.sourceAuthentication === 'UNRESOLVED', `${label} sourceAuthentication must stay UNRESOLVED`);
    assertCondition(g.rights === 'UNRESOLVED', `${label} rights must stay UNRESOLVED`);
    assertCondition(g.expertVerified === false, `${label} expertVerified must stay false`);
  }

  // Workstream C forensic verification: review-b.json 62-char dropped "fd" & span.txt trimmed vs raw SHA-256
  const revB = JSON.parse(lf(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/reviews/kinh-duong-nhap-mieu/review-b.json'), 'utf8')));
  const spanRaw = lf(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/passages/kinh-duong-nhap-mieu/span.txt'), 'utf8'));
  assertCondition(revB.sourceDigest.length === 62, 'Expected 62-char malformed sourceDigest in review-b.json');
  assertCondition(
    sha256Lf(spanRaw.trim()) === '4e4678d385ab38aca3569f5dcfd16bada4fe5393b57da9b7ebfd741645154721',
    'Trimmed-LF SHA-256 mismatch on kinh-duong-nhap-mieu/span.txt',
  );
  assertCondition(
    sha256Lf(spanRaw) === '1eeb7f894f514bdf5d51b74547030f2b1639164766bfbe9d9dc527fb260a124d',
    'Raw-LF SHA-256 mismatch on kinh-duong-nhap-mieu/span.txt',
  );

  // Verify all 15 missing formations, 64 spans, and live re-cast of all 60 ENGINE_CAST witnesses
  const fileCache = new Map();
  const readFileLf = (relPath) => {
    if (!fileCache.has(relPath)) {
      const full = path.join(REPO_ROOT, relPath);
      assertCondition(fs.existsSync(full), `Missing referenced file: ${relPath}`);
      const content = lf(fs.readFileSync(full, 'utf8'));
      fileCache.set(relPath, { content, sha: sha256Lf(content), lines: content.split('\n') });
    }
    return fileCache.get(relPath);
  };

  assertCondition(
    Array.isArray(formDoc.part2MissingFormations15) && formDoc.part2MissingFormations15.length === 15,
    'Expected exactly 15 formations in WS-C',
  );
  const actualComboIds = formDoc.part2MissingFormations15.map((f) => f.combinationId);
  assertCondition(
    JSON.stringify(actualComboIds) === JSON.stringify(EXPECTED_15_COMBOS),
    `Expected exact 15 combination IDs, got ${JSON.stringify(actualComboIds)}`,
  );

  const cache = chartCache ?? createChartCastCache();
  let wsCSpansChecked = 0;
  let wsCWitnessesChecked = 0;
  for (const f of formDoc.part2MissingFormations15) {
    assertCondition(f.governance.publication === 'WITHHELD', `${f.combinationId} must stay WITHHELD`);
    assertCondition(f.governance.publicExposure === false && f.governance.promotedToCatalog === false, `${f.combinationId} must stay private`);

    for (const sp of f.verifiedSourceSpans) {
      wsCSpansChecked += 1;
      const entry = readFileLf(sp.path);
      assertCondition(entry.sha === sp.fileLfSha256, `WS-C fileLfSha256 mismatch on ${f.combinationId} ${sp.path}`);
      const spanText = entry.lines.slice(sp.startLine - 1, sp.endLine).join('\n');
      assertCondition(sha256Lf(spanText) === sp.spanLfSha256, `WS-C spanLfSha256 mismatch on ${f.combinationId} ${sp.path}:${sp.startLine}-${sp.endLine}`);
      if (sp.verbatimExcerpt) {
        assertCondition(spanText === lf(sp.verbatimExcerpt), `WS-C verbatimExcerpt mismatch on ${f.combinationId} ${sp.path}:${sp.startLine}-${sp.endLine}`);
      }
    }

    for (const w of f.liveEngineCastWitnesses) {
      wsCWitnessesChecked += 1;
      assertCondition(w.input.gender === 1 || w.input.gender === -1, `Non-numeric gender on ${f.combinationId} ${w.role}`);
      const val = validateChartInput(w.input);
      assertCondition(val.ok === true, `validateChartInput failed on ${f.combinationId} ${w.role}`);
      assertCondition(isB3LunarYearUncertain(val.value) === w.b3LunarYearUncertain, `Lunar uncertainty mismatch on ${f.combinationId}`);
      const cast = cache.cast(val.value);
      assertCondition(cast?.chart?.ok === true, `Chart cast failed on ${f.combinationId}`);
      const pal = cast.chart.palaces.find((p) => p.functionId === w.anchorFunctionId);
      assertCondition(Boolean(pal) && pal.branchId === w.branchId && pal.branchName === w.branchName, `Anchor palace mismatch on ${f.combinationId} ${w.profileId}`);
      const actualStars = (pal.stars ?? []).map((s) => s.starId);
      assertCondition(JSON.stringify(actualStars) === JSON.stringify(w.starsInPalace), `starsInPalace mismatch on ${f.combinationId} ${w.profileId}`);
      const opp = cast.chart.palaces.find((p) => p.branchId === w.oppositeBranchId);
      const actualOpp = (opp?.stars ?? []).map((s) => s.starId);
      assertCondition(JSON.stringify(actualOpp) === JSON.stringify(w.oppositeStars), `oppositeStars mismatch on ${f.combinationId} ${w.profileId}`);
    }
  }
  assertCondition(wsCSpansChecked === 64, `Expected 64 WS-C spans, got ${wsCSpansChecked}`);
  assertCondition(wsCWitnessesChecked === 60, `Expected 60 WS-C live witnesses, got ${wsCWitnessesChecked}`);

  // Workstream D governance locks, runtime pins, 36 on-disk spans, and 19/40 Khâm Thiên non-promotion
  assertCondition(tuhoaDoc.governance.winnerProfileId === null, 'WS-D winnerProfileId must be null');
  assertCondition(tuhoaDoc.governance.decisionOutcome === 'AI_NO_DECISION', 'WS-D decisionOutcome must be AI_NO_DECISION');
  assertCondition(tuhoaDoc.governance.runtimeActivated === false, 'WS-D runtimeActivated must be false');

  const pins = tuhoaDoc.runtimeAndArtifactIntegrityPins;
  assertCondition(readFileLf(pins.tuHoaMapPath).sha === pins.tuHoaMapLfSha256, 'WS-D tuHoaMapLfSha256 mismatch');
  assertCondition(readFileLf(pins.profilesV1Path).sha === pins.profilesV1LfSha256, 'WS-D profilesV1LfSha256 mismatch');
  assertCondition(profileSetIdentity().profileSetSha256 === pins.d3ProfileSetSha256, 'WS-D d3ProfileSetSha256 mismatch');

  let wsDSpansChecked = 0;
  for (const [key, sp] of Object.entries(tuhoaDoc.verifiedOnDiskSpans)) {
    wsDSpansChecked += 1;
    const entry = readFileLf(sp.path);
    assertCondition(entry.sha === sp.fileLfSha256, `WS-D fileLfSha256 mismatch on ${key}`);
    const joined = entry.lines.slice(sp.startLine - 1, sp.endLine).join('\n');
    const expectedText = sp.spanConvention === 'B3_INCLUSIVE_LF_WITH_TRAILING_NEWLINE' ? `${joined}\n` : joined;
    assertCondition(sha256Lf(expectedText) === sp.spanLfSha256, `WS-D spanLfSha256 mismatch on ${key}`);
  }
  assertCondition(wsDSpansChecked === 36, `Expected 36 WS-D spans, got ${wsDSpansChecked}`);

  const kt = tuhoaDoc.dossiers.dossier3_bacPhaiKhamThienPartialAudit;
  assertCondition(kt.attestedCells21.length === 21 && kt.unresolvedCells19.length === 19, 'Expected 21+19=40 Khâm Thiên cells');
  for (const u of kt.unresolvedCells19) {
    assertCondition(
      u.partialProfileStatus === 'UNRESOLVED_OR_GATED' && u.promotedToPrimaryAttestation === false,
      `Silent promotion violation on Khâm Thiên cell ${u.stem}:${u.slot}`,
    );
  }

  return {
    formationsPackageSha256: formDoc.packageSha256,
    tuhoaPackageSha256: tuhoaDoc.packageSha256,
    wsCSpansChecked,
    wsCWitnessesChecked,
    wsDSpansChecked,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave15FormationsAndTuHoa();
  console.log(
    `PASS Wave 15 Formations & Tứ Hóa check: ${res.wsCSpansChecked}/64 WS-C spans, `
    + `${res.wsCWitnessesChecked}/60 live witnesses, ${res.wsDSpansChecked}/36 WS-D spans `
    + `(formSha=${res.formationsPackageSha256.slice(0, 12)}, tuhoaSha=${res.tuhoaPackageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
