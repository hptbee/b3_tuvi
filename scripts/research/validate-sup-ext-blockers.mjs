#!/usr/bin/env node
// Deterministic validator for Wave 5 extended Menh prepared cohorts (6 units / 18 ENGINE_CAST controls)
// and SUP-EXT-BLOCKERS primary-witness, AST-clause, OD-SUP-THAN-01, and W1-leads matrices.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateChartInput } from '../../backend/src/engine/chartInput.js';
import { activeDecisions } from '../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS, closeDecisions } from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../../backend/src/knowledge/semantics/personalPrediction.js';
import { j2_604NoticeProblem, sectionNoticeProblem } from '../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import {
  PUBLIC_RIGHTS_WORDING,
  digestOf,
  tokenOf,
  validEditorial,
} from '../../backend/src/knowledge/v3Release/v3Content.js';
import { loadPublishedDomainAuthority } from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import { SUPPORTING_LEVELC_UNIT_IDS } from '../../backend/src/knowledge/v3Release/supportingLevelCCohorts.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export const HAN_RE = /[\u4e00-\u9fff]/;
export const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/;
export const FORBIDDEN_BRIGHTNESS_5 = Object.freeze(new Set(['hoa_tinh', 'linh_tinh', 'ta_phu', 'huu_bat', 'van_xuong']));
export const EDITORIAL_STRING_FIELDS = Object.freeze([
  'conditionVi',
  'exclusionVi',
  'cautionVi',
  'detailVi',
  'relationNoticeVi',
  'attributionVi',
  'sourceDisclosureVi',
]);

export const PRIOR_PREPARED_COHORT_FILES = Object.freeze([
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json',
]);

export const WAVE5_OWNED_FILES = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/README.md',
  'docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json',
  'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json',
  'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json',
  'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json',
  'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/WAVE5_BLOCKER_RESOLUTION_REPORT.md',
  'scripts/research/validate-sup-ext-blockers.mjs',
  'backend/test/supportingWave5ExtBlockers.test.mjs',
]);

const sha256Hex = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

const chartCastCache = new Map();
function castChartCached(input) {
  const key = JSON.stringify(input);
  if (!chartCastCache.has(key)) {
    chartCastCache.set(key, normalizedChartCastOf(input));
  }
  return chartCastCache.get(key);
}

const publishedAuthorityCache = new Map();
function loadPublishedAuthorityCached(repoRoot) {
  const key = path.resolve(repoRoot);
  if (!publishedAuthorityCache.has(key)) {
    publishedAuthorityCache.set(key, loadPublishedDomainAuthority(key));
  }
  return publishedAuthorityCache.get(key);
}

function collectPredicateOps(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string') out.push(node.op);
  if (Array.isArray(node.items)) node.items.forEach((child) => collectPredicateOps(child, out));
  return out;
}

function checkRelativeMarkdownLinks(repoRoot, relFile, rawText, errors) {
  const dir = path.dirname(path.join(repoRoot, relFile));
  const linkRe = /\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)/g;
  let match;
  while ((match = linkRe.exec(rawText)) !== null) {
    const target = match[1].trim();
    if (/^[a-z]+:/i.test(target)) continue;
    const resolved = path.resolve(dir, target);
    if (!fs.existsSync(resolved)) {
      errors.push(`${relFile}: broken relative link -> ${target}`);
    }
  }
}

export function validateSupExtBlockers({ repoRoot = REPO_ROOT, overrides = {} } = {}) {
  const errors = [];
  const readRaw = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf8');
  const readLf = (rel) => readRaw(rel).replaceAll('\r\n', '\n');
  const readJson = (rel) => JSON.parse(readRaw(rel));

  // 1. LF-only & trailing-newline checks across owned files present on disk
  for (const rel of WAVE5_OWNED_FILES) {
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) {
      errors.push(`Missing owned file: ${rel}`);
      continue;
    }
    const raw = overrides.rawFiles?.[rel] ?? fs.readFileSync(abs, 'utf8');
    if (raw.includes('\r')) errors.push(`${rel}: contains CR (must be LF-only)`);
    if (!raw.endsWith('\n') || raw.endsWith('\n\n')) {
      errors.push(`${rel}: must end with exactly one trailing LF newline`);
    }
    if (rel.endsWith('.md')) checkRelativeMarkdownLinks(repoRoot, rel, raw, errors);
  }

  const wave5Pkg = overrides.wave5Pkg ?? readJson('docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json');
  const batchNPkg = overrides.batchNPkg ?? readJson('docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json');
  const supBrMatrix = overrides.supBrMatrix ?? readJson('docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json');
  const verbHaoMatrix = overrides.verbHaoMatrix ?? readJson('docs/planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json');
  const thanLeadsAudit = overrides.thanLeadsAudit ?? readJson('docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json');

  const parentSpecText = readLf('docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json');
  const parentSpecSha = sha256Hex(parentSpecText);
  const parentSpec = JSON.parse(parentSpecText);

  const j2Text = readLf('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt');
  const j2FileSha = sha256Hex(j2Text);
  const j2Lines = j2Text.split('\n');

  // 2. Validate Part 1: wave5-ext-menh-cohorts.json
  if (wave5Pkg.schema !== 'b3.supporting-wave5-ext-menh-cohorts/1') errors.push(`Unexpected wave5 schema: ${wave5Pkg.schema}`);
  if (wave5Pkg.registeredInV3Release !== false) errors.push('wave5 registeredInV3Release must be false');
  if (wave5Pkg.interpretationAllowed !== false) errors.push('wave5 interpretationAllowed must be false');
  if (wave5Pkg.governance?.editorialRelease !== 'WITHHELD') errors.push('wave5 governance.editorialRelease must be WITHHELD');
  if (wave5Pkg.governance?.expertVerified !== false) errors.push('wave5 governance.expertVerified must be false');
  if (wave5Pkg.j2FileSha256 !== j2FileSha) errors.push('wave5 j2FileSha256 mismatch');
  if (wave5Pkg.count !== 6 || !Array.isArray(wave5Pkg.cohorts) || wave5Pkg.cohorts.length !== 6) {
    errors.push(`wave5 must contain exactly 6 cohorts (got ${wave5Pkg.cohorts?.length})`);
  }

  // Prior 99 cohorts / 94 cells + v3-release collision checks
  const v3 = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const levelCUnitIdSet = new Set(SUPPORTING_LEVELC_UNIT_IDS);
  const v3UnitIds = new Set(v3.candidates.map((c) => Buffer.from(c.candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8')).filter((id) => !levelCUnitIdSet.has(id)));
  const priorUnitIds = new Set();
  const priorCells = new Set();
  for (const rel of PRIOR_PREPARED_COHORT_FILES) {
    const bundle = readJson(rel);
    for (const c of bundle.cohorts ?? []) {
      priorUnitIds.add(c.unitId);
      priorCells.add(`${c.starId}:${c.palace}`);
    }
  }
  if (priorUnitIds.size !== 99 || priorCells.size !== 94) {
    errors.push(`Expected 99 prior cohorts / 94 prior cells, got ${priorUnitIds.size} / ${priorCells.size}`);
  }

  const cap = loadPublishedAuthorityCached(repoRoot);
  const liveActive = activeDecisions(cap);
  const POST_1052_ACTIVE = new Set(SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => k !== DK.SUP_XIANGSHENG));
  for (const k of SUPPORTING_REACHABLE_DECISION_KEYS) {
    if (POST_1052_ACTIVE.has(k)) {
      if (!liveActive.has(k)) errors.push(`Expected adopted supporting decision ${k} active on live AUTHORITY_V2`);
    } else if (liveActive.has(k)) {
      errors.push(`Unadopted supporting decision key ${k} unexpectedly active on live AUTHORITY_V2`);
    }
  }
  const simAll = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

  const wave5UnitIds = new Set();
  const wave5Cells = new Set();
  let verifiedControls = 0;

  for (const c of wave5Pkg.cohorts ?? []) {
    if (wave5UnitIds.has(c.unitId)) errors.push(`Duplicate wave5 unitId: ${c.unitId}`);
    wave5UnitIds.add(c.unitId);
    const cell = `${c.starId}:${c.palace}`;
    wave5Cells.add(cell);

    if (v3UnitIds.has(c.unitId)) errors.push(`wave5 unitId collides with v3-release: ${c.unitId}`);
    if (priorUnitIds.has(c.unitId)) errors.push(`wave5 unitId collides with prior prepared cohort: ${c.unitId}`);
    if (priorCells.has(cell)) errors.push(`wave5 cell already prepared in prior bundles: ${cell}`);
    if (c.palace !== 'menh') errors.push(`${c.unitId}: expected menh palace, got ${c.palace}`);
    if (c.registrationStatus !== 'NOT_REGISTERED') errors.push(`${c.unitId}: registrationStatus must be NOT_REGISTERED`);
    if (c.j2FileSha256 !== j2FileSha) errors.push(`${c.unitId}: j2FileSha256 mismatch`);

    const expectedLineText = j2Lines[c.j2Line - 1];
    if (expectedLineText === undefined || sha256Hex(expectedLineText) !== c.j2LineSha256) {
      errors.push(`${c.unitId}: j2LineSha256 mismatch at J2:${c.j2Line}`);
    }
    if (c.clause !== expectedLineText) {
      errors.push(`${c.unitId}: clause text mismatch at J2:${c.j2Line}`);
    }
    for (const extra of c.extraSourceLines ?? []) {
      const extraText = j2Lines[extra.line - 1];
      if (extraText !== extra.text || sha256Hex(extraText) !== extra.j2LineSha256) {
        errors.push(`${c.unitId}: extraSourceLines mismatch at J2:${extra.line}`);
      }
    }

    const reqContracts = [...(c.requiredContracts ?? [])].sort();
    const reqDecisions = [...(c.p2Unit?.requiredDecisions ?? [])].sort();
    if (reqContracts.length === 0 || JSON.stringify(reqContracts) !== JSON.stringify(reqDecisions)) {
      errors.push(`${c.unitId}: requiredContracts and p2Unit.requiredDecisions mismatch`);
    }

    const ops = collectPredicateOps(c.p2Unit?.predicate);
    if (!ops.includes('unresolved')) {
      errors.push(`${c.unitId}: must include fail-closed unresolved leaf`);
    }
    if (FORBIDDEN_BRIGHTNESS_5.has(c.starId)) {
      if (ops.includes('brightness')) errors.push(`${c.unitId}: forbidden brightness op on ${c.starId}`);
      if (reqDecisions.includes(DK.SUP_BR)) errors.push(`${c.unitId}: forbidden SUP-BR key on ${c.starId}`);
    }

    if (c.selfExclusionDisclosure?.rule !== 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH' || c.selfExclusionDisclosure?.hostStarId !== c.starId || !c.selfExclusionDisclosure?.disclosedVi) {
      errors.push(`${c.unitId}: missing or invalid selfExclusionDisclosure`);
    }

    // Editorial policy checks across all 8 fields
    if (!Array.isArray(c.editorial?.paragraphs) || c.editorial.paragraphs.length === 0) {
      errors.push(`${c.unitId}: missing editorial.paragraphs`);
    } else {
      for (const p of c.editorial.paragraphs) {
        if (HAN_RE.test(p)) errors.push(`${c.unitId}: Han characters in editorial.paragraphs`);
        if (INTERNAL_CODE_RE.test(p)) errors.push(`${c.unitId}: internal code leak in editorial.paragraphs`);
        if (personalPredictionHits(p).length > 0) errors.push(`${c.unitId}: personalPredictionHits in editorial.paragraphs`);
      }
    }
    for (const field of EDITORIAL_STRING_FIELDS) {
      const val = c.editorial?.[field];
      if (typeof val !== 'string' || val.trim().length === 0) {
        errors.push(`${c.unitId}: missing editorial.${field}`);
        continue;
      }
      if (HAN_RE.test(val)) errors.push(`${c.unitId}: Han characters in editorial.${field}`);
      if (INTERNAL_CODE_RE.test(val)) errors.push(`${c.unitId}: internal code leak in editorial.${field}`);
      if (personalPredictionHits(val).length > 0) errors.push(`${c.unitId}: personalPredictionHits in editorial.${field}`);
    }
    if (c.palace === 'phu_mau' || c.palace === 'tu_tuc') {
      if (sectionNoticeProblem({ palace: c.palace, relationNoticeVi: c.editorial.relationNoticeVi }) !== null) {
        errors.push(`${c.unitId}: OD-H5 sectionNoticeProblem failed`);
      }
    }

    // Real ENGINE_CAST controls
    for (const [ctrlKey, ctrl] of Object.entries(c.engineCastControls ?? {})) {
      verifiedControls += 1;
      const numericGender = ctrl.input?.gender === 'nam' ? 1 : ctrl.input?.gender === 'nu' ? -1 : ctrl.input?.gender;
      const validInput = validateChartInput({ ...ctrl.input, gender: numericGender });
      if (!validInput.ok) {
        errors.push(`${c.unitId} [${ctrlKey}]: invalid chart input`);
        continue;
      }
      const cast = castChartCached(ctrl.input);
      if (!cast?.chart) {
        errors.push(`${c.unitId} [${ctrlKey}]: chart cast failed`);
        continue;
      }
      const { chart } = cast;
      const pal = chart.palaces.find((p) => p.functionId === c.palace);
      if (!pal) {
        errors.push(`${c.unitId} [${ctrlKey}]: missing palace ${c.palace}`);
        continue;
      }
      if (pal.branchId !== ctrl.branchId || pal.branchName !== ctrl.branchName) {
        errors.push(`${c.unitId} [${ctrlKey}]: branch mismatch`);
      }
      const sIds = pal.stars.map((s) => s.starId);
      if (sIds.includes(c.starId) !== ctrl.hostPresent) {
        errors.push(`${c.unitId} [${ctrlKey}]: hostPresent mismatch`);
      }
      if (JSON.stringify(sIds) !== JSON.stringify(ctrl.palaceStars)) {
        errors.push(`${c.unitId} [${ctrlKey}]: palaceStars mismatch`);
      }
      const oppBranchId = ((pal.branchId + 5) % 12) + 1;
      const oppPal = chart.palaces.find((p) => p.branchId === oppBranchId);
      if (ctrl.oppositeBranchId !== oppBranchId || JSON.stringify((oppPal?.stars ?? []).map((s) => s.starId)) !== JSON.stringify(ctrl.oppositeStars)) {
        errors.push(`${c.unitId} [${ctrlKey}]: oppositeStars mismatch`);
      }
      const reqClosedUnit = closeDecisions(c.p2Unit?.requiredDecisions ?? []);
      const unlockedLive = [...reqClosedUnit].every((k) => liveActive.has(k));
      const expected = c.expectedStatuses?.[ctrlKey];
      const expectedLive = unlockedLive ? expected : 'UNRESOLVED';
      const liveRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: liveActive });
      if (liveRes.status !== expectedLive) {
        errors.push(`${c.unitId} [${ctrlKey}]: expected live status ${expectedLive} under AUTHORITY_V2, got ${liveRes.status}`);
      }
      if (unlockedLive && reqClosedUnit.size > 0) {
        const closedActive = new Set([...liveActive].filter((k) => !reqClosedUnit.has(k)));
        const closedRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: closedActive });
        if (closedRes.status !== 'UNRESOLVED') {
          errors.push(`${c.unitId} [${ctrlKey}]: expected fail-closed UNRESOLVED without required decisions, got ${closedRes.status}`);
        }
      }
      const simRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: simAll });
      if (simRes.status !== expected) {
        errors.push(`${c.unitId} [${ctrlKey}]: expected ${expected} under simAll, got ${simRes.status}`);
      }
    }
  }

  if (verifiedControls !== 18 || wave5Pkg.verifiedEngineCastControlsCount !== 18) {
    errors.push(`Expected 18 verified controls, got ${verifiedControls}`);
  }

  const allPreparedUnitIds = new Set([...priorUnitIds, ...wave5UnitIds]);
  const allPreparedCells = new Set([...priorCells, ...wave5Cells]);

  // Reconcile against source-ready-30-disposition.json & census-wave14.generated.json
  const sr30 = readJson('docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/source-ready-30-disposition.json');
  const expected6J2Menh = sr30.remainingBlocked18.pre553MenhMultiVerseEssays_6.map((x) => x.cell).sort();
  if (JSON.stringify([...wave5Cells].sort()) !== JSON.stringify(expected6J2Menh)) {
    errors.push(`wave5 cells ${[...wave5Cells].sort().join(',')} do not match 6 J2 Menh cells in source-ready-30-disposition.json`);
  }
  const census14 = readJson('docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json');
  if (census14.counts?.SOURCE_RESEARCHED !== 473 || census14.noSourceCells !== 475 || census14.counts?.SOURCE_READY !== 99) {
    errors.push('Wave 14 census counts unexpectedly mutated');
  }

  // 2B. Validate Batch N: batch-n-pre553-menh-ext-6/batch.v1.json (b3.supporting-wave5-release-batch/1)
  if (batchNPkg.schema !== 'b3.supporting-wave5-release-batch/1') errors.push(`Unexpected Batch N schema: ${batchNPkg.schema}`);
  if (batchNPkg.batchId !== 'batch-n-pre553-menh-ext-6') errors.push(`Unexpected Batch N batchId: ${batchNPkg.batchId}`);
  if (batchNPkg.tier !== 'TIER_2_EXT_BLOCKER_GATED') errors.push(`Unexpected Batch N tier: ${batchNPkg.tier}`);
  if (batchNPkg.status !== 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT') errors.push(`Unexpected Batch N status: ${batchNPkg.status}`);
  if (batchNPkg.publication !== 'WITHHELD') errors.push('Batch N publication must be WITHHELD');
  if (batchNPkg.registeredInV3Release !== false) errors.push('Batch N registeredInV3Release must be false');
  if (batchNPkg.interpretationAllowed !== false) errors.push('Batch N interpretationAllowed must be false');
  if (batchNPkg.candidateCount !== 6 || batchNPkg.distinctCellCount !== 6 || batchNPkg.candidates?.length !== 6) {
    errors.push('Batch N must contain 6 candidates across 6 distinct cells');
  }
  const batchNUnitIds = (batchNPkg.candidates ?? []).map((c) => c.unitId);
  if (JSON.stringify(batchNUnitIds) !== JSON.stringify([...wave5UnitIds].sort())) {
    errors.push('Batch N candidates must match sorted 6 wave5-ext-menh unitIds');
  }
  const expectedDecKeys = [...new Set((batchNPkg.candidates ?? []).flatMap((c) => c.releaseEligibility?.requiredDecisions ?? []))].sort();
  const expectedContracts = [...new Set(expectedDecKeys.map((k) => k.split('#')[0]))].sort();
  const expectedExtBlockers = [...new Set((batchNPkg.candidates ?? []).flatMap((c) => c.releaseEligibility?.extraBlockerIds ?? []))].sort();
  if (JSON.stringify(batchNPkg.requiredDecisionKeys) !== JSON.stringify(expectedDecKeys)) errors.push('Batch N requiredDecisionKeys mismatch');
  if (JSON.stringify(batchNPkg.requiredContracts) !== JSON.stringify(expectedContracts)) errors.push('Batch N requiredContracts mismatch');
  if (JSON.stringify(batchNPkg.requiredExtendedBlockers) !== JSON.stringify(expectedExtBlockers)) errors.push('Batch N requiredExtendedBlockers mismatch');

  const v3Tokens = new Set(
    v3.candidates
      .map((c) => c.candidateId)
      .filter((tok) => !levelCUnitIdSet.has(Buffer.from(tok.replace(/^v3u-/, ''), 'base64url').toString('utf8'))),
  );
  for (const cand of batchNPkg.candidates ?? []) {
    if (v3Tokens.has(tokenOf(cand.unitId))) errors.push(`Batch N ${cand.unitId} collides with v3-release token`);
    const sp = cand.sourceProvenance;
    const expectedSpan = j2Lines.slice((sp?.line ?? 1) - 1, sp?.endLine ?? 0).join('\n');
    if (!sp || sp.clause !== expectedSpan || sp.lfSpanSha256 !== sha256Hex(expectedSpan) || sp.fileLfSha256 !== j2FileSha) {
      errors.push(`Batch N ${cand.unitId}: sourceProvenance span/sha mismatch`);
    }
    if (sp?.sourceAuthentication !== 'UNRESOLVED' || sp?.rights !== 'UNRESOLVED') {
      errors.push(`Batch N ${cand.unitId}: sourceAuthentication and rights must be UNRESOLVED`);
    }
    if (!validEditorial(cand.editorial)) errors.push(`Batch N ${cand.unitId}: validEditorial failed`);
    if (cand.fieldSha256Map?.paragraphs !== sha256Hex((cand.editorial?.paragraphs ?? []).join('\n'))) {
      errors.push(`Batch N ${cand.unitId}: fieldSha256Map.paragraphs mismatch`);
    }
    for (const p of cand.editorial?.paragraphs ?? []) {
      if (HAN_RE.test(p) || INTERNAL_CODE_RE.test(p) || PUBLIC_RIGHTS_WORDING.test(p.normalize('NFC')) || personalPredictionHits(p).length > 0) {
        errors.push(`Batch N ${cand.unitId}: editorial.paragraphs policy violation`);
      }
    }
    for (const f of EDITORIAL_STRING_FIELDS) {
      const val = cand.editorial?.[f] ?? '';
      if (cand.fieldSha256Map?.[f] !== sha256Hex(val)) errors.push(`Batch N ${cand.unitId}: fieldSha256Map.${f} mismatch`);
      if (HAN_RE.test(val) || INTERNAL_CODE_RE.test(val) || PUBLIC_RIGHTS_WORDING.test(val.normalize('NFC')) || personalPredictionHits(val).length > 0) {
        errors.push(`Batch N ${cand.unitId}: editorial.${f} policy violation`);
      }
    }
    if (sectionNoticeProblem({ palace: cand.palace, relationNoticeVi: cand.editorial?.relationNoticeVi }) !== null) {
      errors.push(`Batch N ${cand.unitId}: sectionNoticeProblem failed`);
    }
    if (
      j2_604NoticeProblem({
        starId: cand.unitId,
        contentDigest: 'none',
        publicContent: { palace: cand.palace, relationNoticeVi: cand.editorial?.relationNoticeVi },
      }) !== null
    ) {
      errors.push(`Batch N ${cand.unitId}: j2_604NoticeProblem failed`);
    }
    const ops = collectPredicateOps(cand.conditionsAndExceptions?.p2Unit?.predicate);
    if (!ops.includes('unresolved')) errors.push(`Batch N ${cand.unitId}: missing unresolved leaf`);
    if (FORBIDDEN_BRIGHTNESS_5.has(cand.starId)) {
      if (ops.includes('brightness')) errors.push(`Batch N ${cand.unitId}: forbidden brightness op`);
      if ((cand.conditionsAndExceptions?.p2Unit?.requiredDecisions ?? []).includes(DK.SUP_BR)) {
        errors.push(`Batch N ${cand.unitId}: forbidden SUP-BR key`);
      }
    }
    const reqClosed = closeDecisions(cand.releaseEligibility?.requiredDecisions ?? []);
    if (reqClosed.size !== (cand.releaseEligibility?.requiredDecisions ?? []).length) {
      errors.push(`Batch N ${cand.unitId}: requiredDecisions not transitively closed`);
    }
    const { releaseEligibility, ...coreCandidate } = cand;
    if (
      releaseEligibility?.readyForAnti1EditorialReviewAfterAdoption !== false ||
      releaseEligibility?.unblockCondition !== 'REQUIRES_MDC_SUP_AND_EXT_BLOCKER_RULINGS' ||
      releaseEligibility?.candidateDigestSha256 !== digestOf(coreCandidate)
    ) {
      errors.push(`Batch N ${cand.unitId}: releaseEligibility or candidateDigestSha256 mismatch`);
    }
    const unlockedCandLive = [...reqClosed].every((k) => liveActive.has(k));
    const closedCandActive = new Set([...liveActive].filter((k) => !reqClosed.has(k)));
    for (const [ctrlKey, ctrl] of Object.entries(cand.witnesses?.engineCastControls ?? {})) {
      const cast = castChartCached(ctrl.input);
      const liveRes = evaluateSupportingPendingUnit({ p2Unit: cand.conditionsAndExceptions.p2Unit, chart: cast.chart, active: liveActive });
      const reqRes = evaluateSupportingPendingUnit({ p2Unit: cand.conditionsAndExceptions.p2Unit, chart: cast.chart, active: reqClosed });
      const expectedReq = cand.witnesses.expectedStatusesUnderRequiredDecisions[ctrlKey];
      const expectedLive = unlockedCandLive ? expectedReq : 'UNRESOLVED';
      if (liveRes.status !== expectedLive || reqRes.status !== expectedReq) {
        errors.push(`Batch N ${cand.unitId} [${ctrlKey}]: witness evaluation mismatch`);
      }
      if (unlockedCandLive && reqClosed.size > 0) {
        const closedRes = evaluateSupportingPendingUnit({ p2Unit: cand.conditionsAndExceptions.p2Unit, chart: cast.chart, active: closedCandActive });
        if (closedRes.status !== 'UNRESOLVED') {
          errors.push(`Batch N ${cand.unitId} [${ctrlKey}]: fail-closed closed-gate mismatch`);
        }
      }
    }
  }

  // 3. Validate Part 2A: supbr-ext-primary-witness-matrix.v1.json (OD-SUPBR-EXT-01, 26 cells)
  if (supBrMatrix.schema !== 'b3.supbr-ext-primary-witness-matrix/1') errors.push('Invalid supbr-ext schema');
  if (supBrMatrix.parentSpec?.lfSha256 !== parentSpecSha) errors.push('supbr-ext parentSpec sha mismatch');
  if (supBrMatrix.governance?.expertVerified !== false || supBrMatrix.governance?.starStatusJsonReadInEvaluator !== false) {
    errors.push('supbr-ext governance flags invalid');
  }
  const supBrProfile = readJson(supBrMatrix.boundSupBrProfile.path);
  if (supBrProfile.contentSha256 !== supBrMatrix.boundSupBrProfile.contentSha256) {
    errors.push('supbr-j2-wave3 contentSha256 mismatch');
  }
  for (const w of supBrMatrix.primaryWitnesses ?? []) {
    if (sha256Hex(readLf(w.path)) !== w.fileLfSha256) {
      errors.push(`supbr-ext witness ${w.witnessId} fileLfSha256 mismatch`);
    }
  }
  for (const starRow of supBrMatrix.starCrossWitnessMatrix ?? []) {
    for (const [lnStr, expectedSha] of Object.entries(starRow.j2LineShas ?? {})) {
      const ln = Number(lnStr);
      if (sha256Hex(j2Lines[ln - 1] ?? '') !== expectedSha) {
        errors.push(`supbr-ext ${starRow.starId} J2:${ln} sha mismatch`);
      }
    }
  }
  const br3 = readJson('docs/knowledge/research/phutinh-sources-wave3/brightness-classification.generated.json');
  const expected26Cells = br3.cells
    .filter((c) => !c.falsePositive && !['J2_FULL_TABLE_JUSTIFIED', 'J2_PARTIAL_8BRANCH_JUSTIFIED'].includes(c.classification))
    .map((c) => c.cell)
    .sort();
  const actual26Cells = (supBrMatrix.targetedCells ?? []).map((c) => c.cell).sort();
  if (supBrMatrix.targetedCellsCount !== 26 || actual26Cells.length !== 26 || JSON.stringify(actual26Cells) !== JSON.stringify(expected26Cells)) {
    errors.push('supbr-ext targetedCells do not match the exact 26 non-J2-table brightness cells');
  }
  for (const tc of supBrMatrix.targetedCells ?? []) {
    if (!allPreparedUnitIds.has(tc.unitId)) errors.push(`supbr-ext unitId not in 105 prepared cohorts: ${tc.unitId}`);
    if (sha256Hex(j2Lines[tc.j2Line - 1] ?? '') !== tc.j2LineSha256) {
      errors.push(`supbr-ext targetedCell ${tc.cell} J2:${tc.j2Line} sha mismatch`);
    }
  }

  // 4. Validate Part 2B: verb-hao-18-clause-decomposition.v1.json (OD-SUP-VERB-HAO-01, 18 clauses)
  if (verbHaoMatrix.schema !== 'b3.verb-hao-18-clause-decomposition/1') errors.push('Invalid verb-hao schema');
  if (verbHaoMatrix.parentSpec?.lfSha256 !== parentSpecSha) errors.push('verb-hao parentSpec sha mismatch');
  if (verbHaoMatrix.j2FileSha256 !== j2FileSha) errors.push('verb-hao j2FileSha256 mismatch');
  const expectedVerbPkg = parentSpec.decisionPackages.find((d) => (d.id ?? d.decisionId) === 'OD-SUP-VERB-HAO-01');
  if (
    !expectedVerbPkg ||
    verbHaoMatrix.totalBlockerCount !== 18 ||
    verbHaoMatrix.clauses?.length !== 18 ||
    JSON.stringify(verbHaoMatrix.breakdown) !== JSON.stringify(expectedVerbPkg.breakdown)
  ) {
    errors.push('verb-hao 18-clause breakdown mismatch against parent spec');
  }
  const bucketCounts = {
    unsupportedVerbOrTokenBeyondMdcSup: 0,
    haoKyOrCostarBeyondMdcSup: 0,
    preparedSupSetExtraUnresolvedOrPunctuation: 0,
  };
  for (const cl of verbHaoMatrix.clauses ?? []) {
    if (!Object.hasOwn(bucketCounts, cl.bucket)) {
      errors.push(`verb-hao unknown bucket: ${cl.bucket}`);
    } else {
      bucketCounts[cl.bucket] += 1;
    }
    const lineText = j2Lines[cl.j2Line - 1];
    if (lineText !== cl.verbatimClause || sha256Hex(lineText ?? '') !== cl.j2LineSha256) {
      errors.push(`verb-hao ${cl.blockerId} J2:${cl.j2Line} text/sha mismatch`);
    }
    if (cl.companionJ2Line !== undefined) {
      if (sha256Hex(j2Lines[cl.companionJ2Line - 1] ?? '') !== cl.companionJ2LineSha256) {
        errors.push(`verb-hao ${cl.blockerId} companion J2:${cl.companionJ2Line} sha mismatch`);
      }
    }
    for (const uid of cl.preparedUnitIds ?? []) {
      if (!allPreparedUnitIds.has(uid)) errors.push(`verb-hao ${cl.blockerId} unknown preparedUnitId ${uid}`);
    }
  }
  if (JSON.stringify(bucketCounts) !== JSON.stringify(verbHaoMatrix.breakdown)) {
    errors.push(`verb-hao computed bucketCounts ${JSON.stringify(bucketCounts)} != ${JSON.stringify(verbHaoMatrix.breakdown)}`);
  }

  // 5. Validate Part 2C: than-and-w1-leads-audit.v1.json (OD-SUP-THAN-01 11 cells + dau_quan:quan_loc + 13 leads)
  if (thanLeadsAudit.schema !== 'b3.than-and-w1-leads-audit/1') errors.push('Invalid than-and-w1-leads schema');
  if (thanLeadsAudit.parentSpec?.lfSha256 !== parentSpecSha) errors.push('than-and-w1-leads parentSpec sha mismatch');
  if (thanLeadsAudit.governance?.fabricatedCells !== 0 || thanLeadsAudit.governance?.expertVerified !== false) {
    errors.push('than-and-w1-leads governance flags invalid');
  }

  const thanCells = (thanLeadsAudit.odSupThan01Audit?.cells ?? []).map((c) => c.cell).sort();
  const expected11Than = sr30.remainingBlocked18.odSrcTb01TanBienRequired_11.map((x) => x.cell).sort();
  if (thanCells.length !== 11 || JSON.stringify(thanCells) !== JSON.stringify(expected11Than)) {
    errors.push('OD-SUP-THAN-01 cells do not match the exact 11 cells in source-ready-30-disposition.json');
  }
  const subCounts = { Q1a: 0, Q1b: 0, Q2: 0 };
  for (const tc of thanLeadsAudit.odSupThan01Audit?.cells ?? []) {
    subCounts[tc.subQuestion] = (subCounts[tc.subQuestion] ?? 0) + 1;
    if (tc.evidencePath !== null) {
      if (sha256Hex(readLf(tc.evidencePath)) !== tc.evidenceLfSha256) {
        errors.push(`OD-SUP-THAN-01 ${tc.cell} evidenceLfSha256 mismatch`);
      }
    }
  }
  if (subCounts.Q1a !== 4 || subCounts.Q1b !== 2 || subCounts.Q2 !== 5) {
    errors.push(`OD-SUP-THAN-01 subQuestion counts mismatch: ${JSON.stringify(subCounts)}`);
  }

  const dq = thanLeadsAudit.temporalScopeD7RemainingCell;
  if (
    dq?.cell !== 'dau_quan:quan_loc' ||
    sha256Hex(j2Lines[dq.classicalDouJunWitness.j2Line - 1] ?? '') !== dq.classicalDouJunWitness.j2LineSha256 ||
    sha256Hex(readLf(dq.tanBienNatalWitness.path)) !== dq.tanBienNatalWitness.fileLfSha256
  ) {
    errors.push('dau_quan:quan_loc temporal/Tan Bien witness verification failed');
  }

  const w1Audit = thanLeadsAudit.odSupW1Leads01Audit;
  const w14ExhaustionText = readLf(w1Audit.wave14AuditPath);
  if (sha256Hex(w14ExhaustionText) !== w1Audit.wave14AuditLfSha256) {
    errors.push('wave14AuditLfSha256 mismatch');
  }
  if (sha256Hex(readLf(w1Audit.najW1Wave3AuditPath)) !== w1Audit.najW1Wave3AuditLfSha256) {
    errors.push('najW1Wave3AuditLfSha256 mismatch');
  }
  const w14Exhaustion = JSON.parse(w14ExhaustionText);
  const w14LeadMap = new Map(w14Exhaustion.scopeGatedAndTemporalClassicalLeads.map((l) => [l.entryId, l]));
  if (w1Audit.auditedLeadsCount !== 13 || w1Audit.auditedLeads?.length !== 13 || w14LeadMap.size !== 13) {
    errors.push('OD-SUP-W1-LEADS-01 must audit all 13 classical leads');
  }
  for (const lead of w1Audit.auditedLeads ?? []) {
    const ref = w14LeadMap.get(lead.entryId);
    if (!ref) {
      errors.push(`Unknown W1 lead entryId: ${lead.entryId}`);
      continue;
    }
    if (sha256Hex(readLf(lead.file)) !== lead.fileLfSha256 || lead.fileLfSha256 !== ref.fileLfSha256) {
      errors.push(`Lead ${lead.entryId} fileLfSha256 mismatch`);
    }
    if (lead.spanLfSha256 !== ref.spanLfSha256) {
      errors.push(`Lead ${lead.entryId} spanLfSha256 mismatch against Wave 14 audit`);
    }
  }
  if (
    w1Audit.corpusCeiling?.totalCatalogCells !== 948 ||
    w1Audit.corpusCeiling?.sourceResearched !== 473 ||
    w1Audit.corpusCeiling?.noSourceCells !== 475 ||
    w1Audit.corpusCeiling?.fabricatedCells !== 0
  ) {
    errors.push('473/948 SOURCE_RESEARCHED and 475 NO_SOURCE ceiling violated');
  }
  if (
    !Array.isArray(w1Audit.sixMandatoryIsolationGroups) ||
    w1Audit.sixMandatoryIsolationGroups.length !== 6 ||
    w1Audit.sixMandatoryIsolationGroups.some((g) => g.preserved !== true)
  ) {
    errors.push('All 6 mandatory quarantine isolation groups must be preserved');
  }

  return Object.freeze({
    ok: errors.length === 0,
    errors: Object.freeze([...errors]),
    summary: Object.freeze({
      wave5Cohorts: wave5UnitIds.size,
      wave5Controls: verifiedControls,
      batchNCandidates: batchNPkg.candidates?.length ?? 0,
      totalPreparedCohorts: allPreparedUnitIds.size,
      totalPreparedCells: allPreparedCells.size,
      sourceReadyPrepared: 87,
      remainingUnpreparedSourceReady: 12,
      supBrExtCells: supBrMatrix.targetedCellsCount,
      verbHaoClauses: verbHaoMatrix.totalBlockerCount,
      odSupThanCells: thanCells.length,
      w1AuditedLeads: w1Audit.auditedLeadsCount,
      sourceResearchedCeiling: 473,
      noSourceCeiling: 475,
    }),
  });
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const res = validateSupExtBlockers();
  if (!res.ok) {
    console.error('FAIL validate-sup-ext-blockers:', JSON.stringify(res.errors, null, 2));
    process.exit(1);
  }
  console.log('OK validate-sup-ext-blockers:', JSON.stringify(res.summary));
}
