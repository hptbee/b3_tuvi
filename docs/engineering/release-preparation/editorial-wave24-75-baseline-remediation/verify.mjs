#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 24 (Workstream A, A01-A10):
 *   - `wave24-editorial-75-baseline-remediation.v1.json`
 *   - `README.md`
 *   - `SEMANTIC_TERMINOLOGY_AND_COHORT_AUDIT.md`
 *   - `ANTI1_POST_RELEASE_CORRECTION_HANDOFF.md`
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { canonicalJson, RELEASE_POLICY } from '../../../../backend/src/knowledge/stars/starContent.js';
import { readV3Inputs, V3_LIBRARY } from '../../../../backend/scripts/buildV3Release.mjs';
import {
  EDITORIAL_FIELDS,
  SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS,
  digestOf,
  exact,
  recordOf,
  rightsWordingIn,
  servedTexts,
  validPublicContent,
  validPublicEditorial,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { v3AiReleaseEvaluator } from '../../../../backend/src/knowledge/v3Release/v3Policy.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateSemanticCondition } from '../../../../backend/src/knowledge/semantics/condition.js';
import { adaptChartFacts } from '../../../../backend/src/knowledge/conditional/chartFacts.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PACKAGE_JSON_PATH = path.join(PKG_DIR, 'wave24-editorial-75-baseline-remediation.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const AUDIT_MD_PATH = path.join(PKG_DIR, 'SEMANTIC_TERMINOLOGY_AND_COHORT_AUDIT.md');
export const HANDOFF_MD_PATH = path.join(PKG_DIR, 'ANTI1_POST_RELEASE_CORRECTION_HANDOFF.md');

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const ADVERSE = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const HARD_DECISION = /^MDC-P2SETS\/1#P2-(KIAN|SISHA|SHA)$/;
const OPPOSITE = /đối cung|xung chiếu|cung đối diện/iu;
const TRINE = /tam hợp|tam phương/iu;
const NOT_EVALUATED_MAIN = /không xét|chưa (?:được )?xét|không được xét|không (?:được )?đánh giá|chưa (?:được )?đánh giá|không tính|chưa (?:được )?tính/iu;
const NOT_EVALUATED_PR968 = /không (?:được )?(?:tự động )?(?:xét|đánh giá|tính)|chưa (?:được )?(?:xét|đánh giá|tính)|không loại trừ|không thuộc điều kiện|nằm ngoài phạm vi/iu;
// Verifier-local pre-W12-2 guard for frozen Wave 24 staged drafts only; live v3Content.js PRIVATE_PUBLIC_TEXT stays strict.
const LEGACY_PRE_W12_2_MDC_ALLOW = /MDC-(?:P2SETS|D3|P2BR)\/1(?![A-Za-z0-9_/#-]|[.:][0-9A-Za-z])/g;
const validPreW122PublicEditorial = (ed) => {
  if (validPublicEditorial(ed)) return true;
  const scrub = (v) => (typeof v === 'string' ? v.replace(LEGACY_PRE_W12_2_MDC_ALLOW, 'LEGACY_TOKEN') : v);
  return validPublicEditorial(Object.fromEntries(Object.entries(ed).map(([k, v]) => [k, Array.isArray(v) ? v.map(scrub) : scrub(v)])));
};
const validPreW122PublicContent = (pc, unitId) => {
  if (validPublicContent(pc, unitId)) return true;
  const scrub = (v) => (typeof v === 'string' ? v.replace(LEGACY_PRE_W12_2_MDC_ALLOW, 'LEGACY_TOKEN') : v);
  return validPublicContent(Object.fromEntries(Object.entries(pc).map(([k, v]) => [k, Array.isArray(v) ? v.map(scrub) : scrub(v)])), unitId);
};

const EXPECTED_COHORT_SIZES = {
  COHORT_A1: 15,
  COHORT_A2: 15,
  COHORT_A3: 15,
  COHORT_A4: 15,
  COHORT_A5: 15,
};

const COHORT_BY_STAR = {
  tu_vi: 'COHORT_A1',
  vu_khuc: 'COHORT_A1',
  thai_duong: 'COHORT_A1',
  thien_phu: 'COHORT_A2',
  thien_co: 'COHORT_A2',
  thien_tuong: 'COHORT_A3',
  thien_dong: 'COHORT_A3',
  cu_mon: 'COHORT_A4',
  that_sat: 'COHORT_A4',
  liem_trinh: 'COHORT_A5',
  pha_quan: 'COHORT_A5',
  thien_luong: 'COHORT_A5',
  thai_am: 'COHORT_A5',
};

const nodes = (n) =>
  !n || typeof n !== 'object'
    ? []
    : Array.isArray(n)
      ? n.flatMap(nodes)
      : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
const sentences = (s) => (typeof s === 'string' ? s.split(/(?<=[.;:!?])\s+/u) : []);

export function mainTrineDisclosureOf(record) {
  const d = record.definition;
  if (!/^P2:/.test(d?.unitId ?? '')) return null;
  const palace = d.anchors?.functionPalaceId;
  const all = nodes([d.condition, d.exclusion]);
  if (!all.some((n) => n.op === 'star_present' && n.target === palace && ADVERSE.has(n.starId))) return null;
  if (all.some((n) => n.op === 'tam_phuong_tu_chinh' && (n.starIds ?? []).some((s) => ADVERSE.has(s)))) return null;
  const text = [record.publicContent?.exclusionVi, record.publicContent?.conditionVi].flatMap(sentences);
  return {
    unitId: d.unitId,
    hard: (record.editorialDefinition?.servedUnder?.decisions ?? []).some((k) => HARD_DECISION.test(k)),
    opposite: text.some((s) => OPPOSITE.test(s)),
    trine: text.some((s) => TRINE.test(s) && NOT_EVALUATED_MAIN.test(s)),
  };
}

export function pr968TrineDisclosureOf(record) {
  const d = record.definition;
  if (!/^P2:/.test(d?.unitId ?? '')) return null;
  const palace = d.anchors?.functionPalaceId;
  const all = nodes([d.condition, d.exclusion]);
  if (!all.some((n) => n.op === 'star_present' && n.target === palace && ADVERSE.has(n.starId))) return null;
  const subjectStar = d.unitId.split(':')[1] ?? '';
  const exclAdverse = nodes([d.exclusion]).some(
    (n) => n.op === 'star_present' && n.target === palace && ADVERSE.has(n.starId),
  );
  const condOtherAdverse = nodes([d.condition]).some(
    (n) => n.op === 'star_present' && n.target === palace && ADVERSE.has(n.starId) && n.starId !== subjectStar,
  );
  if (ADVERSE.has(subjectStar) && !exclAdverse && !condOtherAdverse) return null;
  if (all.some((n) => n.op === 'tam_phuong_tu_chinh' && (n.starIds ?? []).some((s) => ADVERSE.has(s)))) return null;
  const text = [record.publicContent?.exclusionVi, record.publicContent?.conditionVi].flatMap(sentences);
  return {
    unitId: d.unitId,
    hard: (record.editorialDefinition?.servedUnder?.decisions ?? []).some((k) => HARD_DECISION.test(k)),
    opposite: text.some((s) => OPPOSITE.test(s)),
    trine: text.some((s) => TRINE.test(s) && NOT_EVALUATED_PR968.test(s)),
  };
}

export function trineFindingsWith(records, baselineIds, evaluator) {
  const base = new Set(baselineIds);
  const hard = [];
  const offenders = [];
  for (const r of records) {
    const v = evaluator(r);
    if (!v || (v.opposite && v.trine)) continue;
    (v.hard ? hard : offenders).push(v.unitId);
  }
  return {
    hard: hard.sort(),
    offenders: offenders.sort(),
    newOffenders: offenders.filter((u) => !base.has(u)).sort(),
  };
}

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

function scanKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    assertCondition(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    scanKeys(v, `${prefix}.${k}`);
  }
}

function verifyProofReceipt(obj, label) {
  const clone = structuredClone(obj);
  const recorded = clone.proofReceiptSha256;
  assertCondition(typeof recorded === 'string' && /^[0-9a-f]{64}$/.test(recorded), `${label} missing proofReceiptSha256`);
  delete clone.proofReceiptSha256;
  assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `${label} proofReceiptSha256 mismatch`);
}

const stripMeta = (n) =>
  !n || typeof n !== 'object'
    ? n
    : Object.fromEntries(
        Object.entries(n)
          .filter(([k]) => !['origin', 'originRef', 'ruleCode', 'evidence', 'conventions', 'withinConventions'].includes(k))
          .map(([k, v]) => {
            if (k === 'operand' && v === 'SUP_ZONE_OPPOSITE_ONLY') return [k, 'formation'];
            return [k, k === 'items' ? v.map(stripMeta) : k === 'item' ? stripMeta(v) : v];
          }),
      );

export function evalPredicateAst(node, facts) {
  if (!node) return 'NO_MATCH';
  if (node.op === 'and') {
    const ss = node.items.map((i) => evalPredicateAst(i, facts));
    return ss.includes('NO_MATCH') ? 'NO_MATCH' : ss.includes('UNRESOLVED') ? 'UNRESOLVED' : 'MATCH';
  }
  if (node.op === 'or') {
    const ss = node.items.map((i) => evalPredicateAst(i, facts));
    return ss.includes('MATCH') ? 'MATCH' : ss.includes('UNRESOLVED') ? 'UNRESOLVED' : 'NO_MATCH';
  }
  if (node.op === 'not') {
    const s = evalPredicateAst(node.item, facts);
    return s === 'MATCH' ? 'NO_MATCH' : s === 'NO_MATCH' ? 'MATCH' : 'UNRESOLVED';
  }
  if (node.op === 'unresolved' || node.op === 'brightness') return 'UNRESOLVED';
  return evaluateSemanticCondition(stripMeta(node), facts, {}).status;
}

function verifyChartWitness(unitRecord, witness, expectedResults, label) {
  const cast = castLocalChart(witness.input);
  const chart = cast.normalizedChart;
  assertCondition(chart?.ok, `${label} chart cast failed`);
  const facts = adaptChartFacts(cast);
  const pal = chart.palaces.find((p) => p.functionId === unitRecord.definition.anchors.functionPalaceId);
  assertCondition(pal && pal.branchName === witness.branchName && pal.branchId === witness.branchId, `${label} branch mismatch`);
  const cond = evalPredicateAst(unitRecord.definition.condition, facts);
  const excl = evalPredicateAst(unitRecord.definition.exclusion, facts);
  const result =
    cond === 'NO_MATCH'
      ? 'DOES_NOT_APPLY'
      : excl === 'MATCH'
        ? 'EXCLUDED'
        : cond === 'UNRESOLVED' || excl === 'UNRESOLVED'
          ? 'UNRESOLVED'
          : 'APPLIES';
  assertCondition(result === witness.result && expectedResults.includes(result), `${label} expected ${expectedResults.join('/')} got ${result}`);
}

export function buildStagedCandidateRecord(baseRecord, stagedCandidate) {
  const priorAdded = baseRecord.editorialDefinition.revision?.addedSourceRefs ?? [];
  const rev = stagedCandidate.stagedRevisionPreview;
  return recordOf(baseRecord.definition, {
    candidateVersion: stagedCandidate.candidateVersion,
    editorial: stagedCandidate.editorial,
    sentenceMap: stagedCandidate.sentenceMap,
    revision: {
      revision: rev.revision,
      baseDigest: rev.baseDigest,
      motivatedBy: rev.motivatedBy,
      rationale: rev.rationale,
      ...(priorAdded.length ? { addedSourceRefs: priorAdded } : {}),
    },
    ...(baseRecord.editorialDefinition.servedUnder ? { servedUnder: baseRecord.editorialDefinition.servedUnder } : {}),
  });
}

export function readHistoricalWave24Inputs() {
  const HIST_BASE = '73987577ff4114292cc592b8d6624bc162c22b69';
  const histShow = (rel) =>
    execFileSync('git', ['show', `${HIST_BASE}:${rel}`], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).replaceAll('\r\n', '\n');
  const histListTree = (relDir) =>
    execFileSync('git', ['ls-tree', '--name-only', `${HIST_BASE}:${relDir}`], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    })
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .sort();
  const histRevFiles = histListTree('docs/knowledge/releases/v3-interpretation-units/revisions');
  const histRevisionsObj = Object.fromEntries(
    histRevFiles.map((f) => [f, histShow(`docs/knowledge/releases/v3-interpretation-units/revisions/${f}`)]),
  );
  const histReports = {};
  for (const dirRel of [
    'docs/knowledge/releases/v3-interpretation-units/ai-reviews',
    'docs/knowledge/releases/v3-interpretation-units/qa-findings',
  ]) {
    for (const f of histListTree(dirRel)) {
      if (f.endsWith('.json')) histReports[`${dirRel}/${f}`] = histShow(`${dirRel}/${f}`);
    }
  }
  const histTryShow = (rel) => {
    try {
      return histShow(rel);
    } catch {
      return null;
    }
  };
  return {
    HIST_BASE,
    histShow,
    inputs: readV3Inputs(V3_LIBRARY, REPO_ROOT + path.sep, {
      read: (p) => (histReports[p] ?? (p.startsWith('docs/knowledge/releases/') || p.startsWith('backend/src/knowledge/v3Release/') ? histTryShow(p) : fs.readFileSync(path.join(REPO_ROOT, p), 'utf8').replaceAll('\r\n', '\n'))),
      revisions: histRevisionsObj,
      reports: histReports,
    }),
  };
}

export function verifyWave24Editorial75Remediation() {
  const trackedFiles = [__filename, PACKAGE_JSON_PATH, README_PATH, AUDIT_MD_PATH, HANDOFF_MD_PATH];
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

  for (const mdPath of [README_PATH, AUDIT_MD_PATH, HANDOFF_MD_PATH]) {
    const broken = checkMarkdownFile(mdPath, REPO_ROOT);
    assertCondition(broken.length === 0, `Broken markdown links in ${path.basename(mdPath)}: ${JSON.stringify(broken)}`);
  }

  const doc = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
  assertCondition(doc.schema === 'b3.wave24-editorial-75-baseline-remediation/1', 'Unexpected package schema');
  const { packageSha256, ...rest } = doc;
  assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, 'Missing packageSha256');
  assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), 'packageSha256 mismatch');

  scanKeys(doc);
  assertGovernanceLocks(doc, 'root');
  assertGovernanceLocks(doc.governance, 'root.governance');

  const readme = fs.readFileSync(README_PATH, 'utf8');
  const handoffMd = fs.readFileSync(HANDOFF_MD_PATH, 'utf8');
  assertCondition(readme.includes(packageSha256), 'README.md must pin exact packageSha256');
  assertCondition(handoffMd.includes(packageSha256), 'ANTI1_POST_RELEASE_CORRECTION_HANDOFF.md must pin exact packageSha256');

  // Verify A01 inventory against live repo state and Wave 23 (#991)
  const a01 = doc.workstreamA01Inventory;
  verifyProofReceipt(a01, 'workstreamA01Inventory');

  const w23 = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, 'docs/engineering/release-preparation/editorial-wave23-trine-disclosure-remediation/wave23-trine-disclosure-remediation.v1.json'),
      'utf8',
    ),
  );
  const { histShow, inputs } = readHistoricalWave24Inputs();
  const artifact = JSON.parse(histShow('backend/src/knowledge/v3Release/v3-release.v1.json'));
  const baseline = JSON.parse(histShow('backend/test/fixtures/v3TrineDisclosureBaseline.json'));
  assertCondition(!inputs.revisionProblem, `historical readV3Inputs revisionProblem: ${inputs.revisionProblem}`);

  const liveArtifact = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));
  const liveBaseline = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'backend/test/fixtures/v3TrineDisclosureBaseline.json'), 'utf8'));
  const liveInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT + path.sep);
  assertCondition(!liveInputs.revisionProblem, `live readV3Inputs revisionProblem: ${liveInputs.revisionProblem}`);
  assertCondition(
    JSON.stringify(liveBaseline.unitIds) === JSON.stringify(['P2:cu_mon:tu_tuc:1']),
    'Live v3TrineDisclosureBaseline.json must reflect Stage 2 shrink to [P2:cu_mon:tu_tuc:1]',
  );
  const packet = JSON.parse(inputs.packet);
  const liveReleasedIds = new Set(
    liveArtifact.candidates.filter((c) => c.publication === 'released').map((c) => c.candidateId),
  );
  const liveCandidateIds = new Set(liveArtifact.candidates.map((c) => c.candidateId));
  const liveBaselineWithheldIds = new Set(
    liveBaseline.unitIds.map((uid) => packet.records.find((r) => r.definition.unitId === uid)?.starId).filter(Boolean),
  );
  assertCondition(
    Array.isArray(liveArtifact.candidates)
      && liveArtifact.candidates.length >= 323
      && liveReleasedIds.size >= 312
      && artifact.candidates.every((c) => liveCandidateIds.has(c.candidateId))
      && artifact.candidates
        .filter((c) => c.publication === 'released' && !liveBaselineWithheldIds.has(c.candidateId))
        .every((c) => liveReleasedIds.has(c.candidateId)),
    'Live v3-release must monotonically preserve >= 312/323 released baseline',
  );
  const ledger = v3AiReleaseEvaluator.readLedger(inputs.aiLedger);
  const byStar = new Map(packet.records.map((r) => [r.starId, r]));
  const artByStar = new Map(artifact.candidates.map((c) => [c.candidateId, c]));
  const candidates = artifact.candidates.map((c) => byStar.get(c.candidateId));

  assertCondition(baseline.unitIds.length === 75, 'Baseline must contain 75 unitIds');
  assertCondition(a01.committedBaselineCount === 75, 'A01 count must be 75');
  assertCondition(a01.trineOnlyCount === 65 && a01.bothOppositeAndTrineCount === 10, 'A01 65/10 split mismatch');
  assertCondition(a01.reconciliationWithWave23.wave23PackageSha256 === w23.packageSha256, 'Wave 23 packageSha256 mismatch');
  assertCondition(a01.reconciliationWithWave23.overlapWith75BaselineCount === 0, 'Wave 23 overlap must be 0');

  // Verify A02-A07 cohorts and all 75 candidate records
  const a02ToA07 = doc.workstreamA02ToA07Cohorts;
  verifyProofReceipt(a02ToA07, 'workstreamA02ToA07Cohorts');
  assertCondition(a02ToA07.cohortCount === 5 && a02ToA07.totalUnitsCount === 75, 'Expected 5 cohorts / 75 records');
  assertCondition(a02ToA07.records.length === 75, 'Expected 75 unit records');

  const seenUnits = new Set();
  const cohortUnitSets = new Map();
  for (const cDef of a02ToA07.cohortDefinitions) {
    assertCondition(cDef.unitIds.length === EXPECTED_COHORT_SIZES[cDef.cohortId], `${cDef.cohortId} size mismatch`);
    cohortUnitSets.set(cDef.cohortId, new Set(cDef.unitIds));
    for (const u of cDef.unitIds) {
      assertCondition(!seenUnits.has(u), `Duplicate unit across cohorts: ${u}`);
      seenUnits.add(u);
    }
  }
  assertCondition(seenUnits.size === 75, 'Cohort union must equal 75');
  assertCondition(JSON.stringify([...seenUnits].sort()) === JSON.stringify([...baseline.unitIds].sort()), 'Cohort union must match baseline');

  const dualIds = [];
  const stagedCandidates = [];
  const sourceCache = new Map();
  const readSourceCached = (rel) => {
    if (!sourceCache.has(rel)) {
      sourceCache.set(rel, fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8').replaceAll('\r\n', '\n'));
    }
    return sourceCache.get(rel);
  };

  for (const item of a02ToA07.records) {
    verifyProofReceipt(item, item.unitId);
    assertGovernanceLocks(item.governanceLocks, item.unitId);
    assertCondition(cohortUnitSets.get(item.cohortId)?.has(item.unitId), `${item.unitId} cohort assignment mismatch`);
    assertCondition(COHORT_BY_STAR[item.hostStarId] === item.cohortId, `${item.unitId} star-family cohort mismatch`);

    const baseRecord = byStar.get(item.starId);
    const artCand = artByStar.get(item.starId);
    assertCondition(Boolean(baseRecord) && Boolean(artCand), `Missing base/artifact record for ${item.unitId}`);
    assertCondition(sha256Lf(canonicalJson(artCand)) === item.releasedRecordSha256, `${item.unitId} releasedRecordSha256 mismatch`);
    assertCondition(sha256Lf(canonicalJson(baseRecord)) === item.packetRecordSha256, `${item.unitId} packetRecordSha256 mismatch`);
    assertCondition(baseRecord.contentDigest === item.predecessorContentDigest, `${item.unitId} predecessorContentDigest mismatch`);
    assertCondition(baseRecord.sourceRevision === item.predecessorSourceRevision, `${item.unitId} predecessorSourceRevision mismatch`);

    const ledgerLatest = ledger.value.get(item.starId)?.aiVerification?.at(-1);
    assertCondition(ledgerLatest?.decision === 'approved', `${item.unitId} must be approved in AI ledger`);

    for (const sref of item.originalSource) {
      if (sref.path && sref.startLine && sref.endLine) {
        const txt = readSourceCached(sref.path);
        if (sref.fullFileSha256) assertCondition(sha256Lf(txt) === sref.fullFileSha256, `${item.unitId} ${sref.id} fullFileSha256 mismatch`);
        const span = txt.split('\n').slice(sref.startLine - 1, sref.endLine).join('\n');
        assertCondition(span === sref.original && sha256Lf(span) === sref.sha256, `${item.unitId} ${sref.id} span mismatch`);
      }
    }

    assertCondition(item.candidateConditionVi === baseRecord.publicContent.conditionVi, `${item.unitId} candidateConditionVi must preserve conditionVi`);
    assertCondition(
      !item.candidateExclusionVi.includes('cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị'),
      `${item.unitId} retains uncomputed opposite-palace suppression claim`,
    );

    const candEd = item.stagedCandidate.editorial;
    assertCondition(validPreW122PublicEditorial(candEd), `${item.unitId} invalid public editorial`);
    const priorAdded = baseRecord.editorialDefinition.revision?.addedSourceRefs ?? [];
    const citable = new Set([
      ...baseRecord.definition.lineage.sourceRefs.map((s) => s.id),
      ...priorAdded.map((s) => s.id),
    ]);
    const sMap = item.stagedCandidate.sentenceMap;
    assertCondition(
      Array.isArray(sMap) &&
        sMap.length === EDITORIAL_FIELDS.length &&
        new Set(sMap.map((m) => m.field)).size === EDITORIAL_FIELDS.length &&
        sMap.every(
          (m) =>
            exact(m, ['field', 'sha256', 'sourceIds']) &&
            EDITORIAL_FIELDS.includes(m.field) &&
            m.sha256 === digestOf(candEd[m.field]) &&
            Array.isArray(m.sourceIds) &&
            m.sourceIds.every((id) => citable.has(id)),
        ),
      `${item.unitId} invalid sentenceMap or uncitable sourceIds`,
    );
    if (priorAdded.length) {
      assertCondition(
        JSON.stringify(item.stagedCandidate.stagedRevisionPreview.preservedAddedSourceRefs ?? []) === JSON.stringify(priorAdded),
        `${item.unitId} stagedRevisionPreview.preservedAddedSourceRefs mismatch`,
      );
    }

    const candRec = buildStagedCandidateRecord(baseRecord, item.stagedCandidate);
    assertCondition(candRec.sourceRevision === baseRecord.sourceRevision, `${item.unitId} sourceRevision mutated`);
    assertCondition(digestOf(candEd) === item.stagedCandidate.candidateEditorialSha256, `${item.unitId} candidateEditorialSha256 mismatch`);
    assertCondition(digestOf(candRec.publicContent) === item.stagedCandidate.candidatePublicContentSha256, `${item.unitId} candidatePublicContentSha256 mismatch`);
    assertCondition(candRec.contentDigest === item.stagedCandidate.candidateContentSha256, `${item.unitId} candidateContentSha256 mismatch`);
    assertCondition(validPreW122PublicContent(candRec.publicContent, item.unitId), `${item.unitId} invalid publicContent`);
    assertCondition(!rightsWordingIn(candRec.publicContent), `${item.unitId} rights wording detected`);

    const baseRuleG = personalPredictionHits(servedTexts(baseRecord.publicContent).join('\n'));
    const candRuleG = personalPredictionHits(servedTexts(candRec.publicContent).join('\n'));
    assertCondition(candRuleG.length <= baseRuleG.length, `${item.unitId} Rule G regression`);

    const mainLint = trineFindingsWith([candRec], [], mainTrineDisclosureOf);
    const prLint = trineFindingsWith([candRec], [], pr968TrineDisclosureOf);
    assertCondition(mainLint.hard.length === 0 && mainLint.newOffenders.length === 0, `${item.unitId} failed main trine lint`);
    assertCondition(prLint.hard.length === 0 && prLint.newOffenders.length === 0, `${item.unitId} failed PR #968 trine lint`);

    if (item.isA07DualDisclosure) dualIds.push(item.unitId);
    stagedCandidates.push(candRec);
  }
  assertCondition(dualIds.length === 10, `Expected 10 A07 dual-disclosure units, got ${dualIds.length}`);

  // Verify A08 terminology audit
  verifyProofReceipt(doc.workstreamA08TerminologyAudit, 'workstreamA08TerminologyAudit');
  assertCondition(doc.workstreamA08TerminologyAudit.terms.length === 6, 'Expected 6 audited terminology items');

  // Verify A09 isolated in-memory simulation and evalPredicateAst real-chart witnesses
  const a09 = doc.workstreamA09SimulationAndWitnesses;
  verifyProofReceipt(a09, 'workstreamA09SimulationAndWitnesses');

  const patchedByStar = new Map(stagedCandidates.map((r) => [r.starId, r]));
  const simulatedAll = structuredClone(candidates).map((r) => patchedByStar.get(r.starId) ?? r);
  const simMain = trineFindingsWith(simulatedAll, [], mainTrineDisclosureOf);
  const simPr968 = trineFindingsWith(simulatedAll, [], pr968TrineDisclosureOf);
  const baseSet = new Set(baseline.unitIds);
  const tier1W26Set = new Set(SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS);
  const simBaselineRemainingMain = simMain.offenders.filter((u) => baseSet.has(u));
  const simBaselineRemainingPr968 = simPr968.offenders.filter((u) => baseSet.has(u));
  const simNonTier1MainNewOffenders = simMain.newOffenders.filter((u) => !tier1W26Set.has(u));

  assertCondition(simBaselineRemainingMain.length === 0 && simBaselineRemainingPr968.length === 0, 'Simulated baseline offenders did not drop to 0');
  assertCondition(simMain.hard.length === 2 && simNonTier1MainNewOffenders.length === 23, `Non-baseline main counts changed unexpectedly: ${simMain.hard.length}/${simNonTier1MainNewOffenders.length}`);
  assertCondition(simPr968.hard.length === 0 && simPr968.newOffenders.length === 0, `Non-baseline PR #968 counts changed unexpectedly: ${simPr968.hard.length}/${simPr968.newOffenders.length}`);

  const witnessCohortsSeen = new Set();
  const witnessDualSeen = new Set();
  for (const w of a09.evalPredicateAstWitnesses) {
    const rec = candidates.find((r) => r.definition.unitId === w.unitId);
    assertCondition(Boolean(rec), `Witness record missing: ${w.unitId}`);
    witnessCohortsSeen.add(w.cohortId);
    if (w.missingDisclosure === 'BOTH_OPPOSITE_AND_TRINE') witnessDualSeen.add(w.unitId);
    verifyChartWitness(rec, w.positiveWithOppositeAdverse, ['APPLIES'], `${w.unitId}.positiveWithOppositeAdverse`);
    verifyChartWitness(rec, w.positiveWithTrineAdverse, ['APPLIES'], `${w.unitId}.positiveWithTrineAdverse`);
    verifyChartWitness(rec, w.negativeInPalace, ['EXCLUDED', 'UNRESOLVED'], `${w.unitId}.negativeInPalace`);
    verifyChartWitness(rec, w.negativeConditionNotMet, ['DOES_NOT_APPLY'], `${w.unitId}.negativeConditionNotMet`);
  }
  assertCondition(witnessCohortsSeen.size === 5, 'Witnesses must cover all 5 cohorts');
  assertCondition(witnessDualSeen.size === 10, 'Witnesses must cover all 10 A07 dual-disclosure units');

  // Verify A10 handoff index
  const a10 = doc.workstreamA10HandoffIndex;
  verifyProofReceipt(a10, 'workstreamA10HandoffIndex');
  assertGovernanceLocks(a10.governanceLocks, 'workstreamA10HandoffIndex.governanceLocks');
  assertCondition(a10.revisionReservationPolicy.wave24ReservedRevisionIds.length === 0, 'Wave 24 must not reserve revision IDs');
  assertCondition(a10.revisionReservationPolicy.wave24ReservedQaFindingIds.length === 0, 'Wave 24 must not reserve QA finding IDs');
  assertCondition(a10.requiredEditorialReviewPolicy.policy === RELEASE_POLICY, 'A10 release policy mismatch');

  return {
    ok: true,
    packageSha256,
    totalBaselineUnits: a02ToA07.records.length,
    trineOnlyCount: a01.trineOnlyCount,
    a07DualDisclosureCount: dualIds.length,
    a07DualDisclosureUnitIds: dualIds.sort(),
    cohortCounts: a01.cohortCounts,
    wave23OverlapCount: a01.reconciliationWithWave23.overlapWith75BaselineCount,
    simulatedBaselineRemainingMain: simBaselineRemainingMain.length,
    simulatedBaselineRemainingPr968: simBaselineRemainingPr968.length,
    evalPredicateAstWitnessUnits: a09.evalPredicateAstWitnessCount,
    evalPredicateAstScenarios: a09.evalPredicateAstScenarioCount,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (!args.includes('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const summary = verifyWave24Editorial75Remediation();
  console.log(JSON.stringify(summary, null, 2));
}
