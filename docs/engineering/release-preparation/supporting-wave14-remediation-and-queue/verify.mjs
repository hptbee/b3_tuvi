#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 14 PR 2:
 *   - `wave13-25-cell-remediation-and-enriched-witnesses.v1.json` (Workstream C)
 *   - `supporting-241-cell-release-readiness-queue.v1.json` (Workstream D)
 *
 * Verifies LF-only endings, canonical `packageSha256` self-digests, strict WITHHELD/UNRESOLVED locks,
 * live re-casting of ALL 49 enriched ENGINE_CAST witnesses against the real engine (`validateChartInput` +
 * `createChartCastCache` + `evaluateSupportingPendingUnit`), exact 241-cell (`33 + 208`) disjointness
 * proof against `ownership-and-948-cell-partition.v1.json`, zero local absolute paths, and zero broken links.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';
import { createChartCastCache } from '../../../../scripts/release/preflight-supporting-batches.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const W13_REM_JSON_PATH = path.join(PKG_DIR, 'wave13-25-cell-remediation-and-enriched-witnesses.v1.json');
export const QUEUE_241_JSON_PATH = path.join(PKG_DIR, 'supporting-241-cell-release-readiness-queue.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const W13_REM_MD_PATH = path.join(PKG_DIR, 'WAVE13_REMEDIATION_AND_WITNESSES.md');
export const QUEUE_241_MD_PATH = path.join(PKG_DIR, 'SUPPORTING_241_RELEASE_READINESS_QUEUE.md');

const PARTITION_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/ownership-and-948-cell-partition.v1.json',
);
const W13_BATCH_PATHS = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2a-w1-palace-and-axis.v1.json',
  'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2b-qing-taizuo-and-dauquan.v1.json',
  'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2c-dai-hao-palaces.v1.json',
  'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2d-tieu-hao-palaces.v1.json',
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

export function verifyWave14RemediationAndQueue({ chartCache = null } = {}) {
  const trackedFiles = [
    __filename,
    W13_REM_JSON_PATH,
    QUEUE_241_JSON_PATH,
    README_PATH,
    W13_REM_MD_PATH,
    QUEUE_241_MD_PATH,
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

  for (const md of [README_PATH, W13_REM_MD_PATH, QUEUE_241_MD_PATH]) {
    const broken = checkMarkdownFile(md, REPO_ROOT);
    assertCondition(broken.length === 0, `Broken markdown links in ${path.basename(md)}: ${JSON.stringify(broken)}`);
  }

  const w13Raw = fs.readFileSync(W13_REM_JSON_PATH, 'utf8');
  const q241Raw = fs.readFileSync(QUEUE_241_JSON_PATH, 'utf8');

  const w13Doc = JSON.parse(w13Raw);
  const q241Doc = JSON.parse(q241Raw);

  for (const [label, doc] of [
    ['w13Doc', w13Doc],
    ['q241Doc', q241Doc],
  ]) {
    const { packageSha256, ...rest } = doc;
    assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, `${label} missing packageSha256`);
    assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), `${label} packageSha256 mismatch`);
    assertCondition(doc.publication === 'WITHHELD', `${label} publication must stay WITHHELD`);
    assertCondition(doc.registeredInV3Release === false, `${label} registeredInV3Release must stay false`);
    assertCondition(doc.interpretationAllowed === false, `${label} interpretationAllowed must stay false`);
    assertCondition(doc.sourceAuthentication === 'UNRESOLVED', `${label} sourceAuthentication must stay UNRESOLVED`);
    assertCondition(doc.rights === 'UNRESOLVED', `${label} rights must stay UNRESOLVED`);
  }

  // Verify wave13BatchDigests against actual Wave 13 batch files on disk
  const batchByPath = new Map();
  const p2UnitById = new Map();
  for (const rel of W13_BATCH_PATHS) {
    const doc = JSON.parse(lf(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8')));
    batchByPath.set(rel, doc);
    for (const c of doc.candidates) p2UnitById.set(c.unitId, c.conditionsAndExceptions.p2Unit);
  }
  assertCondition(p2UnitById.size === 25, `Expected 25 Wave 13 p2Units, got ${p2UnitById.size}`);
  for (const [code, meta] of Object.entries(w13Doc.wave13BatchDigests)) {
    const diskDoc = batchByPath.get(meta.filePath);
    assertCondition(Boolean(diskDoc), `Unknown Wave 13 batch path for ${code}: ${meta.filePath}`);
    assertCondition(diskDoc.packageSha256 === meta.packageSha256, `Wave 13 batch ${code} packageSha256 mismatch`);
    assertCondition(diskDoc.candidates.length === meta.candidateCount, `Wave 13 batch ${code} candidateCount mismatch`);
  }
  assertCondition(Array.isArray(w13Doc.units) && w13Doc.units.length === 25, 'Expected 25 Wave 13 unit audits');

  const cache = chartCache ?? createChartCastCache();
  const allTargetActive = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
  let enrichedChecked = 0;
  let unreachablesCount = 0;

  for (const u of w13Doc.units) {
    assertCondition(u.publication === 'WITHHELD', `Unit ${u.unitId} publication must stay WITHHELD`);
    assertCondition(u.registeredInV3Release === false, `Unit ${u.unitId} registeredInV3Release must stay false`);
    assertCondition(u.interpretationAllowed === false, `Unit ${u.unitId} interpretationAllowed must stay false`);
    const p2Unit = p2UnitById.get(u.unitId);
    assertCondition(Boolean(p2Unit), `Missing Wave 13 p2Unit for ${u.unitId}`);
    const ax4 = u.axis4_engineCastWitnesses;
    unreachablesCount += (ax4.unreachableWitnessCombinations ?? []).length;

    for (const w of ax4.enrichedWitnessesDiscovered ?? []) {
      enrichedChecked += 1;
      assertCondition(w.input.gender === 1 || w.input.gender === -1, `Non-numeric gender on ${u.unitId}.${w.controlLabel}`);
      const val = validateChartInput(w.input);
      assertCondition(val.ok === true, `validateChartInput failed on ${u.unitId}.${w.controlLabel}`);
      const cast = cache.cast(val.value);
      assertCondition(cast?.chart?.ok === true, `Chart cast failed on ${u.unitId}.${w.controlLabel}`);
      const pal = cast.chart.palaces.find((p) => p.functionId === u.palace);
      assertCondition(Boolean(pal), `Palace missing on ${u.unitId}.${w.controlLabel}`);
      assertCondition(pal.branchId === w.branchId && pal.branchName === w.branchName, `Branch mismatch on ${u.unitId}.${w.controlLabel}`);
      const actualStars = (pal.stars ?? []).map((s) => s.starId);
      assertCondition(actualStars.includes(u.starId) === w.hostPresent, `hostPresent mismatch on ${u.unitId}.${w.controlLabel}`);
      assertCondition(JSON.stringify(actualStars) === JSON.stringify(w.starsInPalace), `starsInPalace mismatch on ${u.unitId}.${w.controlLabel}`);

      if (w.oppositePalace) {
        const opp = cast.chart.palaces.find((p) => p.functionId === w.oppositePalace);
        assertCondition(Boolean(opp) && opp.branchId === w.oppositeBranchId, `Opposite palace mismatch on ${u.unitId}.${w.controlLabel}`);
        const actualOppStars = (opp.stars ?? []).map((s) => s.starId);
        assertCondition(JSON.stringify(actualOppStars) === JSON.stringify(w.oppositeStars), `oppositeStars mismatch on ${u.unitId}.${w.controlLabel}`);
      }
      if (Array.isArray(w.tamHopPalaces)) {
        for (const th of w.tamHopPalaces) {
          const tp = cast.chart.palaces.find((p) => p.functionId === th.functionId);
          assertCondition(Boolean(tp) && tp.branchId === th.branchId, `tamHop palace mismatch on ${u.unitId}.${w.controlLabel}`);
          const actualThStars = (tp.stars ?? []).map((s) => s.starId);
          assertCondition(JSON.stringify(actualThStars) === JSON.stringify(th.stars), `tamHop stars mismatch on ${u.unitId}.${w.controlLabel}`);
        }
      }

      const ev = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: allTargetActive });
      assertCondition(ev.status === w.offlineAllSupportingStatus, `Status mismatch on ${u.unitId}.${w.controlLabel}`);
      assertCondition(ev.status !== 'MATCH', `Enriched witness unexpectedly MATCHed on ${u.unitId}.${w.controlLabel}`);
    }
  }
  assertCondition(enrichedChecked === 49, `Expected 49 live-verified enriched witnesses, got ${enrichedChecked}`);
  assertCondition(unreachablesCount === 10, `Expected 10 mathematical unreachability proofs, got ${unreachablesCount}`);

  // Live-verify tuePhaComparativeWitnesses
  for (const [k, cw] of Object.entries(w13Doc.tuePhaComparativeWitnesses)) {
    if (k === 'note') continue;
    const val = validateChartInput(cw.input);
    assertCondition(val.ok === true, `validateChartInput failed on tuePhaComparativeWitnesses.${k}`);
    const cast = cache.cast(val.value);
    const pal = cast.chart.palaces.find((p) => p.functionId === cw.palace);
    assertCondition(Boolean(pal) && pal.branchName === cw.branchName, `Palace/branch mismatch on tuePhaComparativeWitnesses.${k}`);
    const actualStars = (pal.stars ?? []).map((s) => s.starId);
    assertCondition(JSON.stringify(actualStars) === JSON.stringify(cw.verifiedStars), `verifiedStars mismatch on tuePhaComparativeWitnesses.${k}`);
  }

  // Independently verify 241-cell disjointness & 0 overlap with 43 barred/unreachable cells
  const partition = JSON.parse(lf(fs.readFileSync(PARTITION_PATH, 'utf8')));
  const barred = new Set();
  for (const row of partition.cells) {
    if (/^CAT7[BCDE]_/.test(row.category)) barred.add(row.cell);
    if (row.starId === 'thien_thuong' && row.palaceId !== 'no_boc') barred.add(row.cell);
    if (row.starId === 'thien_su' && row.palaceId !== 'tat_ach') barred.add(row.cell);
  }
  assertCondition(barred.size === 43, `Expected 43 barred/unreachable cells, got ${barred.size}`);

  const releasedCells = q241Doc.releasedBaseline33Cells;
  const unreleasedCells = q241Doc.unreleasedPriorityQueue208Cells;
  assertCondition(Array.isArray(releasedCells) && releasedCells.length === 33, `Expected 33 released cells, got ${releasedCells?.length}`);
  assertCondition(Array.isArray(unreleasedCells) && unreleasedCells.length === 208, `Expected 208 unreleased cells, got ${unreleasedCells?.length}`);

  const seenCells = new Set();
  for (const r of [...releasedCells, ...unreleasedCells]) {
    assertCondition(!seenCells.has(r.cell), `Duplicate cell in 241-cell queue: ${r.cell}`);
    assertCondition(!barred.has(r.cell), `Barred cell overlap in 241-cell queue: ${r.cell}`);
    seenCells.add(r.cell);
  }
  assertCondition(seenCells.size === 241, `Expected 241 distinct cells, got ${seenCells.size}`);

  // Verify pinnedInputs hashes in WS-D (fail closed on missing/malformed entries)
  assertCondition(Array.isArray(q241Doc.pinnedInputs) && q241Doc.pinnedInputs.length === 21, 'Expected 21 pinnedInputs in WS-D');
  for (const [k, info] of Object.entries(q241Doc.pinnedInputs)) {
    assertCondition(Boolean(info?.path && info?.lfSha256), `Malformed WS-D pinnedInputs entry ${k}`);
    const full = path.join(REPO_ROOT, info.path);
    assertCondition(fs.existsSync(full), `Missing WS-D pinned input ${k}: ${info.path}`);
    assertCondition(sha256Lf(fs.readFileSync(full, 'utf8')) === info.lfSha256, `WS-D SHA-256 mismatch on ${info.path}`);
  }

  return {
    w13PackageSha256: w13Doc.packageSha256,
    queue241PackageSha256: q241Doc.packageSha256,
    enrichedWitnessesVerified: enrichedChecked,
    unreachableProofsCount: unreachablesCount,
    distinctPipelineCells: seenCells.size,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave14RemediationAndQueue();
  console.log(
    `PASS Wave 14 Remediation & 241-Cell Queue check: ${res.enrichedWitnessesVerified}/49 live enriched witnesses verified, `
    + `${res.unreachableProofsCount} math proofs, ${res.distinctPipelineCells}/948 distinct cells (0 duplicates, 0 barred overlap) `
    + `(w13Sha=${res.w13PackageSha256.slice(0, 12)}, q241Sha=${res.queue241PackageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
