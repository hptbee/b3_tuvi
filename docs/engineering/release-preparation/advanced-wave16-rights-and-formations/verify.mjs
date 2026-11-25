#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 16 PR 2:
 *   - `rights-and-auth-external-receipt-contracts.v1.json` (Workstream C)
 *   - `anti3-formations-and-tuhoa-evidence-handoff.v1.json` (Workstream D)
 *
 * Verifies LF endings, zero local path leaks across all JSON/MD files, zero broken
 * relative links, canonical `packageSha256` digests, canonical 7-outcome enum alignment,
 * all 4 WS-C gate proofReceiptSha256 hashes, all 22 WS-D evidenceRecord proofReceiptSha256
 * hashes, exact 48+10+1+4=63 catalog partition, live DEF-W15-CAL-01 convertB3 COMPUTED
 * witness verification across all 44 Part-1 witnesses, live validateTreeV3Ext audit
 * reproducing AST-GAP-COMBO46-COHOST-TARGET, and PR #933 zero-drift parity.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3, isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js';
import { profileSetIdentity } from '../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { validateTreeV3Ext } from '../../../../backend/private/formationsV3Ext/schemaAndAuthority.js';
import { inspectCrossSchoolTuHoaStemMatrix } from '../../../../backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js';
import { WAVE12_FORMATION_CATALOG } from '../../../../backend/private/trungChau60/wave12FormationsExt.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const RIGHTS_JSON_PATH = path.join(PKG_DIR, 'rights-and-auth-external-receipt-contracts.v1.json');
export const ADVANCED_JSON_PATH = path.join(PKG_DIR, 'anti3-formations-and-tuhoa-evidence-handoff.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const RIGHTS_MD_PATH = path.join(PKG_DIR, 'RIGHTS_AUTH_ESCALATION_AND_RECEIPT_CONTRACTS.md');
export const ADVANCED_MD_PATH = path.join(PKG_DIR, 'ANTI3_FORMATIONS_AND_TUHOA_CONTRACT_HANDOFF.md');

const CANONICAL_7 = Object.freeze([
  'EVIDENCE_READY',
  'NEEDS_SOURCE_AUTHENTICATION',
  'NEEDS_RIGHTS_CLEARANCE',
  'NEEDS_DOMAIN_DECISION',
  'NEEDS_EDITORIAL_REVIEW',
  'BLOCKED_WITH_EVIDENCE',
  'INSUFFICIENT_EVIDENCE',
]);
const CANONICAL_7_SET = new Set(CANONICAL_7);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

export function verifyWave16RightsAndFormations() {
  const trackedFiles = [
    __filename,
    RIGHTS_JSON_PATH,
    ADVANCED_JSON_PATH,
    README_PATH,
    RIGHTS_MD_PATH,
    ADVANCED_MD_PATH,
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

  for (const md of [README_PATH, RIGHTS_MD_PATH, ADVANCED_MD_PATH]) {
    const broken = checkMarkdownFile(md, REPO_ROOT);
    assertCondition(broken.length === 0, `Broken markdown links in ${path.basename(md)}: ${JSON.stringify(broken)}`);
  }

  const wsC = JSON.parse(fs.readFileSync(RIGHTS_JSON_PATH, 'utf8'));
  const wsD = JSON.parse(fs.readFileSync(ADVANCED_JSON_PATH, 'utf8'));

  // Canonical packageSha256 & governance locks
  for (const [label, doc] of [
    ['wsC', wsC],
    ['wsD', wsD],
  ]) {
    const { packageSha256, ...rest } = doc;
    assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, `${label} missing packageSha256`);
    assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), `${label} packageSha256 mismatch`);
    assertCondition(doc.claimedReleasedDelta === 0, `${label} claimedReleasedDelta must be 0`);
  }

  assertCondition(
    wsC.publication === 'WITHHELD'
      && wsC.registeredInV3Release === false
      && wsC.interpretationAllowed === false
      && wsC.ownerAuthorized === false
      && wsC.releaseAuthorized === false
      && wsC.sourceAuthentication === 'UNRESOLVED'
      && wsC.rights === 'UNRESOLVED'
      && wsC.authenticatedSourcesCount === 0
      && wsC.clearedRightsCount === 0,
    'WS-C governance locks violated',
  );
  assertCondition(
    JSON.stringify(wsC.evidenceReadinessSchemaSpec.sevenOutcomeClassificationVocabulary) === JSON.stringify(CANONICAL_7),
    'WS-C sevenOutcomeClassificationVocabulary must match canonical 7 Wave 16 outcomes',
  );

  // Verify all 4 WS-C gate records & proofReceiptSha256
  assertCondition(Array.isArray(wsC.gateLevelEvidenceRecords) && wsC.gateLevelEvidenceRecords.length === 4, 'Expected 4 WS-C gate records');
  for (const g of wsC.gateLevelEvidenceRecords) {
    assertCondition(CANONICAL_7_SET.has(g.evidenceClassification), `Invalid WS-C gate outcome: ${g.evidenceClassification}`);
    assertCondition(
      g.failClosedState?.publication === 'WITHHELD'
        && g.failClosedState?.ownerAuthorized === false
        && g.failClosedState?.releaseAuthorized === false,
      `WS-C gate ${g.gateId} failClosedState violated`,
    );
    const clone = structuredClone(g);
    const recorded = clone.immutableProvenance?.proofReceiptSha256 ?? clone.proofReceiptSha256;
    if (clone.immutableProvenance?.proofReceiptSha256 !== undefined) delete clone.immutableProvenance.proofReceiptSha256;
    if (clone.proofReceiptSha256 !== undefined) delete clone.proofReceiptSha256;
    assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `WS-C gate ${g.gateId} proofReceiptSha256 mismatch`);
  }

  // Verify ALL 24 primaryDocumentaryAnchors + 4 derivedJuan2 copies + 4 templates + 22 NAJ loci dynamically on disk
  const fileShaCache = new Map();
  const getSha = (relPath) => {
    if (!fileShaCache.has(relPath)) {
      const full = path.join(REPO_ROOT, relPath);
      assertCondition(fs.existsSync(full), `Missing repo file: ${relPath}`);
      fileShaCache.set(relPath, sha256Lf(fs.readFileSync(full, 'utf8')));
    }
    return fileShaCache.get(relPath);
  };
  const anchorSec = wsC.documentaryAnchorVerification3455a367;
  assertCondition(anchorSec.primaryDocumentaryAnchors.length === 24, 'Expected 24 primaryDocumentaryAnchors');
  for (const item of [
    ...anchorSec.primaryDocumentaryAnchors,
    ...anchorSec.derivedJuan2DuplicateCopiesCheck,
    ...anchorSec.humanReviewProtocolTemplates,
  ]) {
    assertCondition(getSha(item.path) === item.lfSha256, `Documentary anchor SHA-256 drift on ${item.path}`);
  }
  assertCondition(anchorSec.najW122LociCompactBindingTable.length === 22, 'Expected 22 NAJ loci');
  for (const loc of anchorSec.najW122LociCompactBindingTable) {
    assertCondition(loc.expertVerified === false, `NAJ locus ${loc.locusId} must stay expertVerified=false`);
    assertCondition(
      getSha(loc.committedTranscriptionPath) === loc.committedTranscriptionLfSha256,
      `NAJ locus ${loc.locusId} transcription SHA-256 mismatch`,
    );
  }

  // WS-D governance locks & canonical 7-outcome enum alignment
  const gD = wsD.governance;
  assertCondition(
    gD.publication === 'WITHHELD'
      && gD.editorialRelease === 'WITHHELD'
      && gD.registeredInV3Release === false
      && gD.interpretationAllowed === false
      && gD.publicExposure === false
      && gD.promotedToCatalog === false
      && gD.runtimeActivated === false
      && gD.sourceAuthentication === 'UNRESOLVED'
      && gD.rights === 'UNRESOLVED'
      && gD.winnerProfileId === null
      && gD.decisionOutcome === 'AI_NO_DECISION'
      && gD.activatedFormationsCount === 0
      && gD.inventedRestorationsCount === 0,
    'WS-D governance locks violated',
  );
  assertCondition(
    JSON.stringify(wsD.evidenceRecordContractSchema.evidenceOutcomeEnum7) === JSON.stringify(CANONICAL_7),
    'WS-D evidenceOutcomeEnum7 must match canonical 7 Wave 16 outcomes',
  );

  // Verify exact 48 + 10 + 1 + 4 = 63 catalog partition against live repo catalog
  const comboResearch = JSON.parse(lf(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/combination-research.json'), 'utf8')));
  const all63 = new Set(comboResearch.entries.map((c) => c.combinationId));
  const v3Set = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));
  const w12Set = new Set(WAVE12_FORMATION_CATALOG.map((d) => d.combinationId));
  const enc10Set = new Set(wsD.part1EncodablePrivateFormations10.map((f) => f.combinationId));
  const d7Id = wsD.part2StrictSeparation.deferredD7TemporalFormation.combinationId;
  const sep4Set = new Set(wsD.part2StrictSeparation.separateNameMismatchAndRemapCases.map((f) => f.combinationId));
  assertCondition(v3Set.size === 36 && w12Set.size === 12 && enc10Set.size === 10 && d7Id === 'combo_21' && sep4Set.size === 4, 'Catalog bucket size mismatch');
  const buckets = [v3Set, w12Set, enc10Set, new Set([d7Id]), sep4Set];
  const union63 = new Set();
  for (const b of buckets) {
    for (const id of b) {
      assertCondition(!union63.has(id), `Overlapping combinationId across buckets: ${id}`);
      union63.add(id);
    }
  }
  assertCondition(union63.size === 63 && all63.size === 63, `Expected 63/63 union, got ${union63.size}/${all63.size}`);
  for (const id of union63) {
    assertCondition(all63.has(id), `Combination ${id} missing from combination-research.json`);
  }

  // Verify all 22 WS-D evidenceRecord proofReceiptSha256, per-record governanceLocks, & canonical outcomes
  const allContainers = [
    ...wsD.part1EncodablePrivateFormations10,
    wsD.part2StrictSeparation.deferredD7TemporalFormation,
    ...wsD.part2StrictSeparation.separateNameMismatchAndRemapCases,
    ...wsD.part3CrossSchoolTuHoaEvidenceContract.evidenceContractRecords,
  ];
  assertCondition(allContainers.length === 22, `Expected 22 WS-D evidence containers, got ${allContainers.length}`);
  for (const c of allContainers) {
    const er = c.evidenceRecord;
    assertCondition(CANONICAL_7_SET.has(er.evidenceOutcome), `Invalid WS-D outcome on ${er.recordId}: ${er.evidenceOutcome}`);
    assertCondition(er.evidenceOutcome !== 'EVIDENCE_READY', `WS-D private/disputed record ${er.recordId} must not be EVIDENCE_READY`);
    assertCondition(
      er.governanceLocks?.publication === 'WITHHELD'
        && er.governanceLocks?.sourceAuthentication === 'UNRESOLVED'
        && er.governanceLocks?.rights === 'UNRESOLVED'
        && er.governanceLocks?.registeredInV3Release === false,
      `WS-D ${er.recordId} governanceLocks violated`,
    );
    const clone = structuredClone(er);
    const recorded = clone.proofReceiptSha256;
    delete clone.proofReceiptSha256;
    assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `WS-D ${er.recordId} proofReceiptSha256 mismatch`);
  }

  // Live DEF-W15-CAL-01 convertB3 COMPUTED check across all 44 Part-1 witnesses & live validateTreeV3Ext across PR #930 ASTs
  const pr930Form = JSON.parse(lf(fs.readFileSync(
    path.join(REPO_ROOT, 'docs/engineering/release-preparation/advanced-wave15-formations-and-tuhoa/trung-chau-15-missing-formations-handoff.v1.json'),
    'utf8',
  )));
  const pr930ByCombo = new Map(pr930Form.part2MissingFormations15.map((f) => [f.combinationId, f]));
  let part1WitnessesComputed = 0;
  let astTreesValid = 0;
  let astTreesInvalid = 0;
  for (const f of wsD.part1EncodablePrivateFormations10) {
    const srcF = pr930ByCombo.get(f.combinationId);
    assertCondition(Boolean(srcF), `Missing PR #930 source for ${f.combinationId}`);
    for (const w of srcF.liveEngineCastWitnesses) {
      const val = validateChartInput(w.input);
      assertCondition(val.ok === true, `validateChartInput failed on ${f.combinationId}`);
      const conv = convertB3({ day: val.value.day, month: val.value.month, year: val.value.year });
      assertCondition(conv.ok === true && conv.calendar.certainty === 'COMPUTED', `Non-COMPUTED witness on ${f.combinationId}`);
      assertCondition(isB3LunarYearUncertain(val.value) === false, `Year-uncertain witness on ${f.combinationId}`);
      part1WitnessesComputed += 1;
    }
    const spec = srcF.executablePredicateSpecification;
    const profiles = spec.profiles ?? (spec.profile ? [spec.profile] : []);
    for (const prof of profiles) {
      for (const treeKey of ['formationConditions', 'breakingConditions', 'restorationConditions']) {
        const ast = prof[treeKey]?.ast;
        if (!ast) continue;
        const v = validateTreeV3Ext(ast);
        if (v.valid) astTreesValid += 1;
        else {
          astTreesInvalid += 1;
          assertCondition(f.combinationId === 'combo_46', `Unexpected invalid AST on ${f.combinationId}.${treeKey}: ${JSON.stringify(v.errors)}`);
        }
      }
    }
  }
  assertCondition(part1WitnessesComputed === 44, `Expected 44 COMPUTED Part-1 witnesses, got ${part1WitnessesComputed}`);
  assertCondition(astTreesValid === 39 && astTreesInvalid === 1, `Expected 39 valid + 1 invalid (combo_46) ASTs, got ${astTreesValid}/${astTreesInvalid}`);

  // Live Cross-School Tứ Hóa parity against PR #933 runtime modules
  assertCondition(profileSetIdentity().profileSetSha256 === 'c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea', 'd3ProfileSetSha256 drift');
  const mat = inspectCrossSchoolTuHoaStemMatrix();
  assertCondition(mat.matrixSha256 === '9dafec3fcaf1e2af57bdda2a54d40f03a8292ccdbac4204d3f26803925d623eb', 'Cross-school matrixSha256 drift');

  return {
    wsCPackageSha256: wsC.packageSha256,
    wsDPackageSha256: wsD.packageSha256,
    gateReceiptsVerified: wsC.gateLevelEvidenceRecords.length,
    advancedReceiptsVerified: allContainers.length,
    part1WitnessesComputed,
    astTreesValid,
    astTreesInvalid,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave16RightsAndFormations();
  console.log(
    `PASS Wave 16 Rights & Advanced Handoff check: ${res.gateReceiptsVerified}/4 gate + ${res.advancedReceiptsVerified}/22 advanced receipts, `
    + `63/63 catalog partition, ${res.part1WitnessesComputed}/44 COMPUTED witnesses, ${res.astTreesValid}/${res.astTreesValid + res.astTreesInvalid} ASTs valid `
    + `(wsCSha=${res.wsCPackageSha256.slice(0, 12)}, wsDSha=${res.wsDPackageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
