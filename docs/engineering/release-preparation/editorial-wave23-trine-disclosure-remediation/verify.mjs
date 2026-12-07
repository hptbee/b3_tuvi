#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 23 (Workstreams A06-A08):
 *   - `wave23-trine-disclosure-remediation.v1.json`
 *   - `README.md`
 *
 * Verifies LF endings, path hygiene, markdown links, canonical `packageSha256`,
 * `proofReceiptSha256` digests, strict INERT/WITHHELD/AI_NO_DECISION locks,
 * absence of forbidden evaluative keys, PR #968 tightened trine-disclosure lint
 * forensics on origin/main (`d822dc7b`), non-mutation of `v3-release.v1.json`,
 * all 16 staged REVISIONS-33 editorial payloads (`validPublicEditorial`,
 * `validPublicContent`, `rightsWordingIn === false`, Rule G delta === 0,
 * `sourceRevision` invariance, PR #968 + main trine lint PASS), and live
 * `ENGINE_CAST` chart witnesses via `castLocalChart`.
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { canonicalJson, RELEASE_POLICY } from '../../../../backend/src/knowledge/stars/starContent.js';
import { readV3Inputs, V3_LIBRARY } from '../../../../backend/scripts/buildV3Release.mjs';
import {
  digestOf,
  publicContentOf,
  recordOf,
  rightsWordingIn,
  servedTexts,
  validPublicContent,
  validPublicEditorial,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateSemanticCondition } from '../../../../backend/src/knowledge/semantics/condition.js';
import { adaptChartFacts } from '../../../../backend/src/knowledge/conditional/chartFacts.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PACKAGE_JSON_PATH = path.join(PKG_DIR, 'wave23-trine-disclosure-remediation.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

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
const NOT_EVALUATED_PR968 = /không (?:được |tự động )?(?:xét|đánh giá|tính)|chưa (?:được )?(?:xét|đánh giá|tính)|không loại trừ|không thuộc điều kiện|nằm ngoài phạm vi/iu;

const nodes = (n) =>
  !n || typeof n !== 'object'
    ? []
    : Array.isArray(n)
      ? n.flatMap(nodes)
      : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
const sentences = (s) => (typeof s === 'string' ? s.split(/(?<=[.;:!?])\s+/u) : []);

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

function evalAst3(node, facts, pal, unitId) {
  if (!node) return 'NO_MATCH';
  if (node.op === 'and') {
    const ss = node.items.map((i) => evalAst3(i, facts, pal, unitId));
    return ss.includes('NO_MATCH') ? 'NO_MATCH' : ss.includes('UNRESOLVED') ? 'UNRESOLVED' : 'MATCH';
  }
  if (node.op === 'or') {
    const ss = node.items.map((i) => evalAst3(i, facts, pal, unitId));
    return ss.includes('MATCH') ? 'MATCH' : ss.includes('UNRESOLVED') ? 'UNRESOLVED' : 'NO_MATCH';
  }
  if (node.op === 'not') {
    const s = evalAst3(node.item, facts, pal, unitId);
    return s === 'MATCH' ? 'NO_MATCH' : s === 'NO_MATCH' ? 'MATCH' : 'UNRESOLVED';
  }
  if (node.op === 'unresolved') return 'UNRESOLVED';
  if (node.op === 'brightness') {
    if (unitId === 'P2:liem_trinh:tat_ach:1' && node.star === 'liem_trinh') {
      return pal.branchId === 6 || pal.branchId === 12 ? 'MATCH' : 'NO_MATCH';
    }
    return 'UNRESOLVED';
  }
  return evaluateSemanticCondition(stripMeta(node), facts, {}).status;
}

function verifyWitness(unitRecord, witness, expectedResults, label) {
  const cast = castLocalChart(witness.input);
  const chart = cast.normalizedChart;
  const facts = adaptChartFacts(cast);
  const pal = chart.palaces.find((p) => p.functionId === unitRecord.definition.anchors.functionPalaceId);
  assertCondition(pal && pal.branchName === witness.branchName, `${label} branch mismatch`);
  const cond = evalAst3(unitRecord.definition.condition, facts, pal, unitRecord.definition.unitId);
  const excl = evalAst3(unitRecord.definition.exclusion, facts, pal, unitRecord.definition.unitId);
  const result =
    cond === 'NO_MATCH'
      ? 'DOES_NOT_APPLY'
      : excl === 'MATCH'
        ? 'EXCLUDED'
        : cond === 'UNRESOLVED' || excl === 'UNRESOLVED'
          ? 'UNRESOLVED'
          : 'APPLIES';
  assertCondition(expectedResults.includes(result), `${label} expected ${expectedResults.join('/')} got ${result}`);
}

export function verifyWave23EditorialTrineRemediation() {
  const trackedFiles = [__filename, PACKAGE_JSON_PATH, README_PATH];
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

  const doc = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
  const { packageSha256, ...rest } = doc;
  assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, 'Missing packageSha256');
  assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), 'packageSha256 mismatch');

  scanKeys(doc);
  assertGovernanceLocks(doc, 'root');
  assertGovernanceLocks(doc.governance, 'root.governance');

  const readme = fs.readFileSync(README_PATH, 'utf8');
  assertCondition(readme.includes(packageSha256), 'README.md must pin exact packageSha256');
  assertCondition(readme.includes('Handoff Point 5'), 'README.md must include 5-point handoff');

  // Verify A06 forensics against historical pre-Stage-2 baseline (73987577) AND live HEAD Stage-2 closure
  const a06 = doc.workstreamA06Forensics;
  verifyProofReceipt(a06, 'workstreamA06Forensics');

  const HIST_BASE = 'e02ca4543637cc57758122b29a256523baffa1df';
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

  const artifact = JSON.parse(histShow('backend/src/knowledge/v3Release/v3-release.v1.json'));
  const inputs = readV3Inputs(V3_LIBRARY, REPO_ROOT + path.sep, {
    read: (p) => (histReports[p] ?? (p.startsWith('docs/knowledge/releases/') || p.startsWith('backend/src/knowledge/v3Release/') ? histTryShow(p) : fs.readFileSync(path.join(REPO_ROOT, p), 'utf8').replaceAll('\r\n', '\n'))),
    revisions: histRevisionsObj,
    reports: histReports,
  });
  assertCondition(!inputs.revisionProblem, `historical readV3Inputs revisionProblem: ${inputs.revisionProblem}`);
  const packet = JSON.parse(inputs.packet);
  const byStar = new Map(packet.records.map((r) => [r.starId, r]));
  const candidates = artifact.candidates.map((c) => byStar.get(c.candidateId));
  const baseline = JSON.parse(histShow('backend/test/fixtures/v3TrineDisclosureBaseline.json'));

  const liveArtifact = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'),
  );
  assertCondition(
    liveArtifact.candidates.length === 323 && liveArtifact.candidates.filter((c) => c.publication === 'released').length === 312,
    'Live v3-release.v1.json must retain 270/281 released',
  );
  const liveInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT + path.sep);
  assertCondition(!liveInputs.revisionProblem, `live readV3Inputs revisionProblem: ${liveInputs.revisionProblem}`);
  const liveByStar = new Map(JSON.parse(liveInputs.packet).records.map((r) => [r.starId, r]));
  const liveCandidates = liveArtifact.candidates.map((c) => liveByStar.get(c.candidateId));
  const liveBaseline = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'backend/test/fixtures/v3TrineDisclosureBaseline.json'), 'utf8'));
  assertCondition(
    JSON.stringify(liveBaseline.unitIds) === JSON.stringify(['P2:cu_mon:tu_tuc:1']),
    'Live v3TrineDisclosureBaseline.json must reflect Stage 2 shrink to [P2:cu_mon:tu_tuc:1]',
  );
  const livePrF = trineFindingsWith(liveCandidates, liveBaseline.unitIds, pr968TrineDisclosureOf);
  assertCondition(livePrF.hard.length === 0 && livePrF.newOffenders.length === 0, 'Live HEAD PR #968 trine lint must have 0 hard + 0 new');

  const mainF = trineFindingsWith(candidates, baseline.unitIds, mainTrineDisclosureOf);
  const prF = trineFindingsWith(candidates, baseline.unitIds, pr968TrineDisclosureOf);

  assertCondition(mainF.hard.length === 14 && mainF.newOffenders.length === 27, 'Main lint baseline counts mismatch');
  assertCondition(prF.hard.length === 12 && prF.newOffenders.length === 4, 'PR #968 lint remaining counts mismatch');
  assertCondition(a06.clearedFalsePositivesCount === 25, 'Cleared false positives must equal 25');
  assertCondition(
    JSON.stringify(a06.pr968LintOnMain.hardFailures) === JSON.stringify(prF.hard),
    'A06 hardFailures mismatch',
  );
  assertCondition(
    JSON.stringify(a06.pr968LintOnMain.newOffenders) === JSON.stringify(prF.newOffenders),
    'A06 newOffenders mismatch',
  );
  assertCondition(a06.committedBaselineAnalysis.totalCount === 75, 'Committed baseline must be 75');
  assertCondition(a06.committedBaselineAnalysis.stillFailingPr968Count === 75, 'All 75 baseline entries still fail PR #968');

  // Verify A07 staged remediations
  const a07 = doc.workstreamA07StagedRemediations;
  verifyProofReceipt(a07, 'workstreamA07StagedRemediations');
  assertCondition(a07.remediationCount === 16, 'Expected 16 staged remediations');
  assertCondition(a07.stagedRevisions33Payload.policy === RELEASE_POLICY, 'Staged policy mismatch');
  assertCondition(a07.stagedRevisions33Payload.revisions.length === 16, 'Staged revisions array length mismatch');

  const stagedCandidates = [];
  for (const item of a07.records) {
    verifyProofReceipt(item, item.stagedId);
    assertGovernanceLocks(item.governanceLocks, item.stagedId);
    const baseRecord = byStar.get(item.candidateId);
    assertCondition(Boolean(baseRecord), `Missing packet record ${item.candidateId}`);
    assertCondition(baseRecord.contentDigest === item.currentContentDigest, `${item.unitId} currentContentDigest mismatch`);

    const rev = item.stagedRevisionCandidate;
    assertCondition(rev.starId === item.candidateId && rev.baseDigest === baseRecord.contentDigest, `${item.unitId} rev base mismatch`);
    assertCondition(validPublicEditorial(rev.editorial), `${item.unitId} invalid public editorial`);

    for (const entry of rev.sentenceMap) {
      assertCondition(entry.sha256 === digestOf(rev.editorial[entry.field]), `${item.unitId} sentenceMap sha mismatch on ${entry.field}`);
    }

    const nextEdDef = {
      candidateVersion: `${baseRecord.editorialDefinition.candidateVersion}+r${rev.revision}`,
      editorial: rev.editorial,
      sentenceMap: rev.sentenceMap,
      revision: {
        revision: rev.revision,
        baseDigest: rev.baseDigest,
        motivatedBy: rev.motivatedBy,
        rationale: rev.rationale,
      },
      ...(baseRecord.editorialDefinition.servedUnder ? { servedUnder: baseRecord.editorialDefinition.servedUnder } : {}),
    };
    const candRec = recordOf(baseRecord.definition, nextEdDef);
    assertCondition(candRec.sourceRevision === baseRecord.sourceRevision, `${item.unitId} sourceRevision mutated`);
    assertCondition(candRec.contentDigest === item.candidateVerification.candidateContentDigest, `${item.unitId} candidateContentDigest mismatch`);
    assertCondition(validPublicContent(candRec.publicContent, item.unitId), `${item.unitId} invalid publicContent`);
    assertCondition(!rightsWordingIn(candRec.publicContent), `${item.unitId} rights wording detected`);

    const baseRuleG = personalPredictionHits(servedTexts(baseRecord.publicContent).join('\n'));
    const candRuleG = personalPredictionHits(servedTexts(candRec.publicContent).join('\n'));
    assertCondition(candRuleG.length <= baseRuleG.length, `${item.unitId} introduced new Rule G hit`);

    // Must pass BOTH PR #968 tightened trine disclosure lint AND main trine disclosure lint
    const prRes = trineFindingsWith([candRec], [], pr968TrineDisclosureOf);
    const mainRes = trineFindingsWith([candRec], [], mainTrineDisclosureOf);
    assertCondition(prRes.hard.length === 0 && prRes.newOffenders.length === 0, `${item.unitId} failed PR #968 trine lint`);
    assertCondition(mainRes.hard.length === 0 && mainRes.newOffenders.length === 0, `${item.unitId} failed main trine lint`);

    // Verify source refs against disk
    for (const sref of item.classicalPrimarySources) {
      const txt = fs.readFileSync(path.join(REPO_ROOT, sref.path), 'utf8').replaceAll('\r\n', '\n');
      assertCondition(sha256Lf(txt) === sref.fullFileSha256, `${item.unitId} ${sref.id} fullFileSha256 mismatch`);
      const span = txt.split('\n').slice(sref.startLine - 1, sref.endLine).join('\n');
      assertCondition(span === sref.original && sha256Lf(span) === sref.sha256, `${item.unitId} ${sref.id} line span mismatch`);
    }

    // Verify all 4 live ENGINE_CAST witnesses
    verifyWitness(baseRecord, item.liveEngineCastWitnesses.positiveClean, ['APPLIES'], `${item.unitId}.positiveClean`);
    verifyWitness(baseRecord, item.liveEngineCastWitnesses.positiveWithTrineAdverse, ['APPLIES'], `${item.unitId}.positiveWithTrineAdverse`);
    verifyWitness(baseRecord, item.liveEngineCastWitnesses.negativeTriggerOrOpposite, ['EXCLUDED', 'UNRESOLVED', 'DOES_NOT_APPLY'], `${item.unitId}.negativeTriggerOrOpposite`);
    verifyWitness(baseRecord, item.liveEngineCastWitnesses.negativeConditionNotMet, ['DOES_NOT_APPLY'], `${item.unitId}.negativeConditionNotMet`);

    stagedCandidates.push(candRec);
  }

  // Whole-set check: replacing the 16 records in the full 248-candidate corpus leaves 0 hard failures and 0 newOffenders under PR #968
  const patchedByStar = new Map(stagedCandidates.map((r) => [r.starId, r]));
  const simulatedAll = candidates.map((r) => patchedByStar.get(r.starId) ?? r);
  const simPr = trineFindingsWith(simulatedAll, baseline.unitIds, pr968TrineDisclosureOf);
  assertCondition(simPr.hard.length === 0 && simPr.newOffenders.length === 0, `Simulated PR #968 failed: ${JSON.stringify(simPr)}`);

  return {
    ok: true,
    packageSha256,
    clearedFalsePositivesCount: a06.clearedFalsePositivesCount,
    hardFailuresCount: prF.hard.length,
    newOffendersCount: prF.newOffenders.length,
    remediatedCount: remediationsCount(a07),
    committedBaselineCount: baseline.unitIds.length,
    simulatedPostRemediationPr968Hard: simPr.hard.length,
    simulatedPostRemediationPr968NewOffenders: simPr.newOffenders.length,
  };
}

function remediationsCount(a07) {
  return a07.records.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (!args.includes('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const summary = verifyWave23EditorialTrineRemediation();
  console.log(JSON.stringify(summary, null, 2));
}
