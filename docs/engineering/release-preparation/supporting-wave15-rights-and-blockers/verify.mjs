#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 15 PR 1:
 *   - `source-rights-decision-closure.v1.json` (Workstream A)
 *   - `supporting-release-blockers-closure.v1.json` (Workstream B)
 *
 * Verifies LF-only endings, zero local absolute path leaks across all JSON/MD files,
 * zero broken relative markdown links, canonical `packageSha256` self-digests, strict
 * WITHHELD/UNRESOLVED governance locks, pinned on-disk SHA-256 hashes, PR #920 surgical
 * patch beforeFieldSha256 parity, 33+208=241 cell parity, and live ENGINE_CAST comparative witnesses.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';
import { createChartCastCache } from '../../../../scripts/release/preflight-supporting-batches.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const RIGHTS_JSON_PATH = path.join(PKG_DIR, 'source-rights-decision-closure.v1.json');
export const BLOCKERS_JSON_PATH = path.join(PKG_DIR, 'supporting-release-blockers-closure.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const RIGHTS_MD_PATH = path.join(PKG_DIR, 'SOURCE_RIGHTS_DECISION_CLOSURE.md');
export const BLOCKERS_MD_PATH = path.join(PKG_DIR, 'SUPPORTING_BLOCKERS_AND_ANTI1_HANDOFF.md');

const PR920_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave14-tier1-batches/tier1-24-pure-j2-staged-batches.v1.json',
);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

export function verifyWave15RightsAndBlockers({ chartCache = null } = {}) {
  const trackedFiles = [
    __filename,
    RIGHTS_JSON_PATH,
    BLOCKERS_JSON_PATH,
    README_PATH,
    RIGHTS_MD_PATH,
    BLOCKERS_MD_PATH,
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

  for (const md of [README_PATH, RIGHTS_MD_PATH, BLOCKERS_MD_PATH]) {
    const broken = checkMarkdownFile(md, REPO_ROOT);
    assertCondition(broken.length === 0, `Broken markdown links in ${path.basename(md)}: ${JSON.stringify(broken)}`);
  }

  const rightsDoc = JSON.parse(fs.readFileSync(RIGHTS_JSON_PATH, 'utf8'));
  const blockersDoc = JSON.parse(fs.readFileSync(BLOCKERS_JSON_PATH, 'utf8'));

  for (const [label, doc] of [
    ['rightsDoc', rightsDoc],
    ['blockersDoc', blockersDoc],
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

  // Workstream A governance locks & pinned hashes
  assertCondition(rightsDoc.releaseAuthorized === false, 'WS-A releaseAuthorized must be false');
  assertCondition(rightsDoc.authenticatedSourcesCount === 0, 'WS-A authenticatedSourcesCount must be 0');
  assertCondition(rightsDoc.clearedRightsCount === 0, 'WS-A clearedRightsCount must be 0');
  const v3Art = rightsDoc.verifiedRepoBaselinePostPR924.v3ReleaseArtifact;
  assertCondition(
    sha256Lf(fs.readFileSync(path.join(REPO_ROOT, v3Art.path), 'utf8')) === v3Art.lfSha256,
    'WS-A v3-release.v1.json SHA-256 mismatch',
  );
  let wsAPinsChecked = 1;
  for (const pin of rightsDoc.verifiedRepoBaselinePostPR924.coreGovernancePinnedFiles) {
    assertCondition(Boolean(pin?.path && pin?.lfSha256), 'Malformed WS-A coreGovernancePinnedFiles entry');
    const full = path.join(REPO_ROOT, pin.path);
    assertCondition(fs.existsSync(full), `Missing WS-A pinned file: ${pin.path}`);
    assertCondition(sha256Lf(fs.readFileSync(full, 'utf8')) === pin.lfSha256, `WS-A SHA-256 mismatch on ${pin.path}`);
    wsAPinsChecked += 1;
  }

  const wsGate = rightsDoc.gateClosurePackages['GATE-RIGHTS-WIKISOURCE-02'];
  const najGate = rightsDoc.gateClosurePackages['GATE-PLATE-NAJ-03'];
  assertCondition(wsGate.cohortChecklist30Total.totalCells === 30, 'Expected 30 WS-CONTRIB cells in WS-A');
  assertCondition(
    najGate.humanPaleographerVerificationWorksheet.totalPlateGatedCells === 37
      && najGate.humanPaleographerVerificationWorksheet.totalUniqueLociToInspect === 22,
    'Expected 37 plate-gated cells / 22 NAJ loci in WS-A',
  );
  for (const locus of najGate.humanPaleographerVerificationWorksheet.loci) {
    assertCondition(locus.expertVerified === false, `NAJ locus ${locus.locusId} must stay expertVerified=false`);
  }

  // Workstream B governance locks, 36 pinned inputs, 241-cell invariant, PR #920 patch parity
  assertCondition(blockersDoc.claimedReleasedDelta === 0, 'WS-B claimedReleasedDelta must be 0');
  assertCondition(Array.isArray(blockersDoc.verifiedInputPins) && blockersDoc.verifiedInputPins.length === 36, 'Expected 36 WS-B verifiedInputPins');
  for (const pin of blockersDoc.verifiedInputPins) {
    assertCondition(Boolean(pin?.path && pin?.lfSha256), 'Malformed WS-B verifiedInputPins entry');
    const full = path.join(REPO_ROOT, pin.path);
    assertCondition(fs.existsSync(full), `Missing WS-B pinned file: ${pin.path}`);
    assertCondition(sha256Lf(fs.readFileSync(full, 'utf8')) === pin.lfSha256, `WS-B SHA-256 mismatch on ${pin.path}`);
  }

  const inv = blockersDoc.verifiedMatrixInvariant;
  assertCondition(
    inv.releasedCells === 33
      && inv.unreleasedPipelineCells === 208
      && inv.totalPipelineCells === 241
      && inv.barredQuarantinedUnreachableCells === 43
      && inv.totalMatrixCells === 948,
    'WS-B 241/948 matrix invariant mismatch',
  );

  const stages = blockersDoc.priority7_evidenceReadinessProgressionLedger.evidenceReadinessStages;
  assertCondition(Array.isArray(stages) && stages.length === 7, 'Expected 7 evidence readiness stages S0..S6');
  for (const st of stages) {
    assertCondition(st.claimedReleasedCells === 33, `Stage ${st.stage} claimedReleasedCells must stay 33`);
  }

  // Verify PR #920 still carries all 4 surgical pure-J2 prose defects verbatim
  const pr920 = JSON.parse(lf(fs.readFileSync(PR920_PATH, 'utf8')));
  const pr920Units = new Map();
  for (const wave of Object.values(pr920.stagedWaves)) {
    for (const c of wave.candidates) pr920Units.set(c.unitId, c);
  }
  assertCondition(pr920Units.size === 24, `Expected 24 PR #920 candidates, got ${pr920Units.size}`);
  const patches = blockersDoc.priority1_pr920VsPr917CrossCheckAndSurgicalPatches.surgicalPureJ2Patches;
  assertCondition(patches.length === 4, `Expected 4 surgical pure-J2 patches, got ${patches.length}`);
  for (const p of patches) {
    assertCondition(p.stillPresentInPr920 === true, `Expected stillPresentInPr920=true on ${p.unitId}`);
    const cand = pr920Units.get(p.unitId);
    assertCondition(Boolean(cand), `Missing ${p.unitId} in PR #920`);
    const beforeMap = p.optionA_surgicalProsePatchForSingleUnitPredicate.beforeFieldSha256;
    const afterMap = p.optionA_surgicalProsePatchForSingleUnitPredicate.afterFieldSha256;
    const afterVals = p.optionA_surgicalProsePatchForSingleUnitPredicate.after;
    for (const [fieldName, expectedSha] of Object.entries(beforeMap)) {
      let currentVal;
      if (fieldName === 'paragraphs') currentVal = cand.editorial.paragraphs.join('\n');
      else if (fieldName === 'detailVi') currentVal = cand.editorial.detailVi;
      else if (fieldName === 'exclusionVi') currentVal = cand.editorial.exclusionVi;
      else if (fieldName === 'sourceDisclosureVi') currentVal = cand.editorial.sourceDisclosureVi;
      else if (fieldName === 'exceptions[1].disclosureVi') {
        currentVal = cand.conditionsAndExceptions.exceptions[1].disclosureVi;
      } else {
        throw new Error(`Unexpected field in beforeFieldSha256: ${fieldName}`);
      }
      assertCondition(
        sha256Lf(currentVal) === expectedSha,
        `PR #920 beforeFieldSha256 drift on ${p.unitId} ${fieldName}`,
      );
      let patchedVal;
      if (fieldName === 'paragraphs') {
        const nextParas = [...cand.editorial.paragraphs];
        nextParas[1] = afterVals['paragraphs[1]'];
        patchedVal = nextParas.join('\n');
      } else if (fieldName === 'exceptions[1].disclosureVi') {
        patchedVal = afterVals['conditionsAndExceptions.exceptions[1].disclosureVi'];
      } else {
        patchedVal = afterVals[fieldName];
      }
      assertCondition(
        sha256Lf(patchedVal) === afterMap[fieldName],
        `PR #920 afterFieldSha256 drift on ${p.unitId} ${fieldName}`,
      );
    }
  }

  // Live-cast comparative witnesses for Hao (tue_pha) and La Vong (tu_vi opposite pha_quan)
  const cache = chartCache ?? createChartCastCache();
  const liveChecks = [
    {
      label: 'tuePha_with_locTon_taiBach',
      input: { name: 'W15', day: 1, month: 3, year: 2004, hour: 18, gender: 1 },
      palace: 'tai_bach',
      branchName: 'Dần',
      mustContain: ['loc_ton', 'tue_pha'],
    },
    {
      label: 'tuePha_with_daLa_liemTrinh_phuMau',
      input: { name: 'W15', day: 9, month: 3, year: 2018, hour: 22, gender: 1 },
      palace: 'phu_mau',
      branchName: 'Thìn',
      mustContain: ['liem_trinh', 'da_la', 'tue_pha'],
    },
    {
      label: 'laVong_phaQuan_opposite_tuVi',
      input: { name: 'W15', day: 6, month: 3, year: 1981, hour: 10, gender: 1 },
      palace: 'menh',
      branchName: 'Tuất',
      mustContain: ['pha_quan', 'kinh_duong', 'dia_vong'],
      oppPalace: 'thien_di',
      oppMustContain: ['tu_vi', 'thien_la'],
    },
  ];
  for (const lc of liveChecks) {
    const val = validateChartInput(lc.input);
    assertCondition(val.ok === true, `validateChartInput failed for ${lc.label}`);
    const cast = cache.cast(val.value);
    const pal = cast.chart.palaces.find((p) => p.functionId === lc.palace);
    assertCondition(Boolean(pal) && pal.branchName === lc.branchName, `Palace/branch mismatch on ${lc.label}`);
    const ids = new Set((pal.stars ?? []).map((s) => s.starId));
    for (const s of lc.mustContain) assertCondition(ids.has(s), `Missing ${s} on ${lc.label}`);
    if (lc.oppPalace) {
      const opp = cast.chart.palaces.find((p) => p.functionId === lc.oppPalace);
      const oppIds = new Set((opp?.stars ?? []).map((s) => s.starId));
      for (const s of lc.oppMustContain) assertCondition(oppIds.has(s), `Missing opposite ${s} on ${lc.label}`);
    }
  }

  return {
    rightsPackageSha256: rightsDoc.packageSha256,
    blockersPackageSha256: blockersDoc.packageSha256,
    wsAPinsChecked,
    wsBPinsChecked: blockersDoc.verifiedInputPins.length,
    pr920SurgicalPatchesChecked: patches.length,
    liveComparativeWitnessesChecked: liveChecks.length,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave15RightsAndBlockers();
  console.log(
    `PASS Wave 15 Rights & Blockers check: ${res.wsAPinsChecked} WS-A + ${res.wsBPinsChecked} WS-B pinned files, `
    + `${res.pr920SurgicalPatchesChecked}/4 PR#920 patches verified, ${res.liveComparativeWitnessesChecked}/3 live witnesses `
    + `(rightsSha=${res.rightsPackageSha256.slice(0, 12)}, blockersSha=${res.blockersPackageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
