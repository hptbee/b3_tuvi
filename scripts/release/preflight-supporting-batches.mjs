#!/usr/bin/env node
// Post-Adoption Fast Lane preflight & Anti-1 review-bundle packager (KA-03).
// Read-only, deterministic, fail-closed validator for Wave 5 supporting batches and prepared cohorts.
// Never mutates v3-release.v1.json, never fabricates Owner authority, and never marks candidates RELEASED.
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import { tokenOf, unitIdOf } from '../../backend/src/knowledge/v3Release/v3Content.js';
import { sectionNoticeProblem, j2_604NoticeProblem } from '../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { activeDecisions, inspectAuthority, COMBINED_AUTHORITY_MODE } from '../../backend/src/knowledge/semantics/domainContracts/authority.js';
import {
  AUTHORITY_MODES,
  DECISION_INFO,
  DK,
  SUPPORTING_REACHABLE_DECISION_KEYS,
} from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import {
  SUPSET_JI_B_PRIME,
  SUPSET_JI_WIDER_ARM_UNRESOLVED,
  SUPSET_SHA_WIDER_ARM_UNRESOLVED,
  SUPSET_SISHA,
} from '../../backend/src/knowledge/semantics/domainContracts/supSet.js';
import { VALID_FUNCTIONAL_PALACES } from '../../backend/src/knowledge/semantics/domainContracts/supGrp.js';
import { personalPredictionHits } from '../../backend/src/knowledge/semantics/personalPrediction.js';
import { canonicalJson } from '../../backend/src/knowledge/stars/starContent.js';
import { validateChartInput } from '../../backend/src/engine/chartInput.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { deriveV3Release, readV3Inputs, readV3Text, v3CheckProblems, V3_LIBRARY, V3_PATHS } from '../../backend/scripts/buildV3Release.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(MODULE_DIR, '../..');

export const PREFLIGHT_SCHEMA = 'b3.supporting-fast-lane-preflight/1';
export const ANTI1_REVIEW_PACKAGE_SCHEMA = 'b3.anti1-supporting-review-package/1';
export const WAVE5_BATCH_SCHEMA = 'b3.supporting-wave5-release-batch/1';
export const DEFAULT_FAST_LANE_INPUTS = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json',
]);

export const FORBIDDEN_BRIGHTNESS_5 = Object.freeze([
  'hoa_tinh',
  'huu_bat',
  'linh_tinh',
  'ta_phu',
  'van_xuong',
]);
const FORBIDDEN_BRIGHTNESS_SET = new Set(FORBIDDEN_BRIGHTNESS_5);
const REACHABLE_SUPPORTING_SET = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const OFFLINE_ALL_SUPPORTING_KEYS = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

const KNOWN_SOURCE_PATHS = Object.freeze({
  J2: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
  J3: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
  W1_NAJ: 'docs/knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt',
  NAJ_W1: 'docs/knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt',
  TOAN_THU_WIKISOURCE_J1: 'docs/knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt',
  J1: 'docs/knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt',
  LEVELC_BASIS: 'docs/knowledge/research/v3-p2-supporting-levelc-general-basis/supporting-general-basis-79.txt',
});

const EDITORIAL_SCALAR_FIELDS = Object.freeze([
  'conditionVi',
  'exclusionVi',
  'cautionVi',
  'detailVi',
  'relationNoticeVi',
  'attributionVi',
  'sourceDisclosureVi',
]);

const HAN_RE = /[\u4e00-\u9fff]/u;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|MDC-[A-Z0-9-]+\/\d+|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b|CSI-(?:v\d+|D)-[A-Za-z0-9_-]+|CLM-[A-Za-z0-9_-]+|DE-P\d+-\d+|B3-[A-Z]+-v\d+-\d+/u;
const HEX64_RE = /^[a-f0-9]{64}$/;
const SELF_EXCLUSION_PROSE_RE = /tự loại trừ|không tự tính|ngoài chính|ngoài hai sao|ngoài bản thân|cát tinh khác|sát tinh khác|không tính chính|thuộc nhóm Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt hoặc Thiên Mã/iu;
const TAN_BIEN_ID_RE = /(?:^|[^a-z0-9])(?:tan[_-]?bien|thai[_-]?thu[_-]?lang|od[_-]?src[_-]?tb[_-]?01)(?:$|[^a-z0-9])/i;
const CLASS_D_CLASS_RE = /^(?:D|CLASS[_ -]?D|MODERN[_ -]?COPYRIGHT(?:ED)?)$/i;
const CLASS_D_SOURCE_RE = /(?:vuong[_ -]?dinh[_ -]?chi|wang[_ -]?tingzhi|nguyen[_ -]?manh[_ -]?bao|modern[_ -]?copyright)/i;

const FORBIDDEN_AUTHORITY_OPTION_KEYS = Object.freeze([
  'allowMockAuthority',
  'mockAuthority',
  'simulatedDecisions',
  'overrideActiveDecisions',
  'forcePromotion',
  'markReleased',
]);

const SUPSET_JI_OVERLAP_STARS = new Set([...SUPSET_JI_B_PRIME, ...SUPSET_JI_WIDER_ARM_UNRESOLVED]);
const SUPSET_SISHA_EXACT_STARS = new Set(SUPSET_SISHA);
const SUPSET_SHA_OVERLAP_STARS = new Set([...SUPSET_SISHA, ...SUPSET_SHA_WIDER_ARM_UNRESOLVED]);

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const v of Object.values(value)) deepFreeze(v);
    Object.freeze(value);
  }
  return value;
}

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Set) && !(v instanceof Map);
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function normalizeRepoRelPath(repoRoot, rawPath) {
  if (typeof rawPath !== 'string' || !rawPath.trim()) return null;
  const resolved = path.isAbsolute(rawPath) ? path.normalize(rawPath) : path.resolve(repoRoot, rawPath);
  const rel = path.relative(repoRoot, resolved).split(path.sep).join('/');
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  return rel;
}

/**
 * Create a deterministic birth-input chart cache around `normalizedChartCastOf`.
 * Keyed by canonical JSON of the 5 birth coordinates so 100+ candidates run in <1s.
 */
export function createChartCastCache() {
  const map = new Map();
  let hits = 0;
  let misses = 0;
  return Object.freeze({
    cast(rawControlOrInput) {
      const inp = isPlainObject(rawControlOrInput?.input) ? rawControlOrInput.input : rawControlOrInput;
      if (!isPlainObject(inp)) return null;
      const key = canonicalJson({
        day: inp.day ?? null,
        gender: inp.gender ?? null,
        hour: inp.hour ?? null,
        month: inp.month ?? null,
        year: inp.year ?? null,
      });
      if (map.has(key)) {
        hits += 1;
        return map.get(key);
      }
      misses += 1;
      const castResult = normalizedChartCastOf({
        name: typeof inp.name === 'string' ? inp.name : 'c',
        day: inp.day,
        month: inp.month,
        year: inp.year,
        hour: inp.hour,
        gender: inp.gender,
      });
      map.set(key, castResult);
      return castResult;
    },
    stats() {
      return Object.freeze({ uniqueCharts: map.size, hits, misses });
    },
  });
}

function createSourceFileCache(repoRoot) {
  const cache = new Map();
  return {
    get(rawRelPath) {
      const rel = normalizeRepoRelPath(repoRoot, rawRelPath);
      if (!rel) return { ok: false, code: 'SOURCE_PATH_INVALID', relPath: String(rawRelPath) };
      if (cache.has(rel)) return cache.get(rel);
      const abs = path.join(repoRoot, rel);
      if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
        const res = { ok: false, code: 'SOURCE_FILE_MISSING', relPath: rel };
        cache.set(rel, res);
        return res;
      }
      const text = lf(fs.readFileSync(abs, 'utf8'));
      const res = {
        ok: true,
        relPath: rel,
        text,
        sha256: sha256Lf(text),
        lines: text.split('\n'),
      };
      cache.set(rel, res);
      return res;
    },
  };
}

let cachedDefaultRepoAuthority;
function getDefaultRepoPublishedAuthority(repoRoot, reloadAuthority = false) {
  if (!reloadAuthority && repoRoot === DEFAULT_REPO_ROOT) {
    if (cachedDefaultRepoAuthority === undefined) {
      cachedDefaultRepoAuthority = loadPublishedDomainAuthority(repoRoot);
    }
    return cachedDefaultRepoAuthority;
  }
  return loadPublishedDomainAuthority(repoRoot);
}

/**
 * Enforce genuine minted OWNER / COMBINED `AUTHORITY_V2` capability.
 * Rejects booleans, plain objects, Sets, Arrays, unfrozen objects, and simulated capabilities.
 */
export function resolvePreflightAuthority(repoRoot = DEFAULT_REPO_ROOT, options = {}) {
  if (!isPlainObject(options)) {
    throw new Error('FORGED_OR_INVALID_AUTHORITY_REJECTED: options must be a plain object');
  }
  for (const forbidden of FORBIDDEN_AUTHORITY_OPTION_KEYS) {
    if (Object.hasOwn(options, forbidden) && options[forbidden] !== undefined) {
      throw new Error(`FORGED_OR_INVALID_AUTHORITY_REJECTED: forbidden option "${forbidden}"`);
    }
  }

  let capability;
  const callerSupplied = Object.hasOwn(options, 'authority') && options.authority !== undefined;
  if (callerSupplied) {
    const candidate = options.authority;
    if (
      candidate === null
      || typeof candidate !== 'object'
      || Array.isArray(candidate)
      || candidate instanceof Set
      || candidate instanceof Map
      || !Object.isFrozen(candidate)
    ) {
      throw new Error('FORGED_OR_INVALID_AUTHORITY_REJECTED: authority must be a genuine frozen capability');
    }
    const report = inspectAuthority(candidate);
    if (
      !report
      || report.simulated !== false
      || report.adopted !== true
      || (report.mode !== AUTHORITY_MODES.OWNER && report.mode !== COMBINED_AUTHORITY_MODE)
    ) {
      throw new Error('FORGED_OR_INVALID_AUTHORITY_REJECTED: capability was not minted by owner/combined authority');
    }
    capability = candidate;
  } else {
    capability = getDefaultRepoPublishedAuthority(repoRoot, options.reloadAuthority === true);
  }

  const report = capability ? inspectAuthority(capability) : null;
  if (
    capability !== null
    && (
      !report
      || report.simulated !== false
      || report.adopted !== true
      || (report.mode !== AUTHORITY_MODES.OWNER && report.mode !== COMBINED_AUTHORITY_MODE)
    )
  ) {
    throw new Error('FORGED_OR_INVALID_AUTHORITY_REJECTED: loaded authority failed integrity check');
  }

  const liveActive = capability ? activeDecisions(capability) : new Set();
  const activeAll = [...liveActive].sort(cmpStr);
  const activeSupportingDecisions = SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => liveActive.has(k));

  return Object.freeze({
    capability,
    liveActive,
    summary: deepFreeze({
      authorityAvailable: capability !== null,
      mode: report?.mode ?? 'CLOSED_UNAVAILABLE',
      adopted: report?.adopted === true,
      simulated: false,
      trustedBaseRevision: report?.trustedBaseRevision ?? null,
      trustedBaseRevisionV2: report?.trustedBaseRevisionV2 ?? null,
      activeDecisionCount: activeAll.length,
      activeDecisions: activeAll,
      activeSupportingDecisions,
    }),
  });
}

function expandDecisionPrerequisites(keys) {
  const out = new Set(keys);
  let changed = true;
  while (changed) {
    changed = false;
    for (const k of [...out]) {
      for (const req of DECISION_INFO[k]?.requires ?? []) {
        if (!out.has(req)) {
          out.add(req);
          changed = true;
        }
      }
    }
  }
  return [...out].sort(cmpStr);
}

function collectPredicateLeaves(node, out = []) {
  if (!isPlainObject(node)) return out;
  if (typeof node.op === 'string') {
    if (node.op === 'and' || node.op === 'or') {
      if (Array.isArray(node.items)) {
        for (const child of node.items) collectPredicateLeaves(child, out);
      }
    } else {
      out.push(node);
    }
  }
  return out;
}

function allPathsHitUnresolved(node) {
  if (!isPlainObject(node) || typeof node.op !== 'string') return false;
  if (node.op === 'unresolved') return true;
  if (node.op === 'and') {
    return Array.isArray(node.items) && node.items.some((child) => allPathsHitUnresolved(child));
  }
  if (node.op === 'or') {
    return Array.isArray(node.items) && node.items.length > 0 && node.items.every((child) => allPathsHitUnresolved(child));
  }
  return false;
}

function parseLineSpan(rawSpan) {
  if (isPlainObject(rawSpan)) {
    const startLine = rawSpan.startLine ?? rawSpan.start ?? rawSpan.fromLine;
    const endLine = rawSpan.endLine ?? rawSpan.end ?? rawSpan.toLine ?? startLine;
    if (Number.isSafeInteger(startLine) && Number.isSafeInteger(endLine) && startLine >= 1 && endLine >= startLine) {
      return { startLine, endLine, sha256: rawSpan.lfSha256 ?? rawSpan.sha256 ?? null };
    }
    return null;
  }
  if (typeof rawSpan === 'string') {
    const m = /^([1-9]\d*)(?:-([1-9]\d*))?$/.exec(rawSpan.trim());
    if (m) {
      const startLine = Number(m[1]);
      const endLine = m[2] ? Number(m[2]) : startLine;
      if (Number.isSafeInteger(startLine) && Number.isSafeInteger(endLine) && endLine >= startLine) {
        return { startLine, endLine, sha256: null };
      }
    }
  }
  return null;
}

const canonicalQBatchId = /^batch-q(?:1-khong-kiep-j2-cohost|2-j2-j3-palace-clauses|3-naj-w1-classical|4-j1-fawei-w1-fixed)$/;

function normalizeCandidate(raw, doc, inputMeta, index) {
  const isWave5 = doc.schema === WAVE5_BATCH_SCHEMA || Array.isArray(doc.candidates);
  const p2Unit = raw?.conditionsAndExceptions?.p2Unit ?? raw?.p2Unit ?? null;
  const unitId = raw?.unitId ?? p2Unit?.unitId ?? `${inputMeta.path}#${index}`;
  const starId = raw?.starId ?? p2Unit?.starId ?? null;
  const palace = raw?.palace ?? raw?.palaceId ?? p2Unit?.palace ?? null;

  const sp = isPlainObject(raw?.sourceProvenance) ? raw.sourceProvenance : {};
  const re = isPlainObject(raw?.releaseEligibility) ? raw.releaseEligibility : {};
  const sourceId = sp.source ?? sp.sourceId ?? sp.corpus ?? raw?.source ?? (
    raw?.j2Line !== undefined ? 'J2' : raw?.j3Line !== undefined ? 'J3' : (raw?.w1Line !== undefined || raw?.w1LineNumber !== undefined) ? 'W1_NAJ' : null
  );

  const explicitFilePath = sp.filePath ?? sp.path ?? sp.sourceFile ?? sp.file ?? raw?.sourcePath ?? raw?.w1File ?? raw?.w1RestorationFile ?? null;
  const resolvedSourcePath = explicitFilePath ?? (sourceId && Object.hasOwn(KNOWN_SOURCE_PATHS, sourceId) ? KNOWN_SOURCE_PATHS[sourceId] : null);

  const line = sp.line ?? sp.lineNumber ?? sp.clauseLine ?? sp.j2Line ?? sp.j3Line ?? sp.w1Line
    ?? raw?.j2Line ?? raw?.j3Line ?? raw?.w1Line ?? raw?.w1LineNumber ?? null;
  const rawSpan = sp.lineSpan ?? sp.span ?? raw?.lineSpan
    ?? (sp.endLine != null && sp.endLine !== line
      ? { startLine: line, endLine: sp.endLine, sha256: sp.lfSpanSha256 ?? null }
      : null);
  const parsedSpan = parseLineSpan(rawSpan);
  const lineSha256 = sp.lfSpanSha256 ?? sp.lineSha256 ?? sp.spanSha256 ?? sp.clauseLfSha256 ?? sp.lfSha256 ?? sp.j2LineSha256 ?? sp.j3LineSha256 ?? sp.w1LineSha256
    ?? parsedSpan?.sha256 ?? raw?.j2LineSha256 ?? raw?.j3LineSha256 ?? raw?.w1LineSha256 ?? raw?.sourceLineSha256 ?? raw?.lineSha256 ?? null;
  const fileSha256 = sp.fileLfSha256 ?? sp.fileSha256 ?? sp.sourceFileSha256 ?? sp.j2FileSha256 ?? sp.w1FileSha256
    ?? raw?.j2FileSha256 ?? raw?.w1FileSha256 ?? raw?.sourceFileSha256 ?? null;
  const clause = sp.clause ?? sp.verbatimText ?? sp.rawText ?? sp.excerpt ?? raw?.clause ?? null;
  const clauseSha256 = sp.clauseSha256 ?? raw?.clauseSha256 ?? raw?.w1ClauseSha256 ?? null;

  const rawAuthField = sp.sourceAuthentication?.status ?? sp.sourceAuthentication
    ?? re.sourceAuthentication?.status ?? re.sourceAuthentication
    ?? raw?.sourceAuthentication?.status ?? raw?.sourceAuthentication
    ?? doc?.sourceAuthentication?.status ?? doc?.sourceAuthentication;
  const rawRightsField = sp.rights?.status ?? sp.rights ?? sp.rightsStatus
    ?? re.rights?.status ?? re.rights ?? re.rightsStatus
    ?? raw?.rights?.status ?? raw?.rights ?? raw?.rightsStatus
    ?? doc?.rights?.status ?? doc?.rights ?? doc?.rightsStatus;

  const sourceAuthentication = rawAuthField === undefined ? (isWave5 ? null : 'UNRESOLVED') : rawAuthField;
  const rights = rawRightsField === undefined ? (isWave5 ? null : 'UNRESOLVED') : rawRightsField;

  const sourceClass = sp.sourceClass ?? sp.editionClass ?? sp.rightsClass ?? raw?.sourceClass ?? raw?.editionClass ?? raw?.rightsClass ?? null;
  const rawExternalText = sp.rawText ?? sp.verbatimText ?? sp.pdfText ?? sp.tanBienText ?? raw?.rawText ?? raw?.pdfText ?? raw?.tanBienText ?? null;

  const engineCastControls = raw?.witnesses?.engineCastControls
    ?? raw?.witnesses?.controls
    ?? raw?.engineCastControls
    ?? null;
  const expectedStatuses = raw?.witnesses?.expectedStatuses
    ?? raw?.witnesses?.expectedStatusesUnderRequiredDecisions
    ?? raw?.expectedStatuses
    ?? null;
  const selfExclusionDisclosure = raw?.conditionsAndExceptions?.selfExclusionDisclosure
    ?? raw?.selfExclusionDisclosure
    ?? p2Unit?.selfExclusionDisclosure
    ?? null;
  const hasExplicitSelfExclusionKey = Boolean(
    (isPlainObject(raw?.conditionsAndExceptions) && Object.hasOwn(raw.conditionsAndExceptions, 'selfExclusionDisclosure'))
    || (isPlainObject(raw) && Object.hasOwn(raw, 'selfExclusionDisclosure'))
    || (isPlainObject(p2Unit) && Object.hasOwn(p2Unit, 'selfExclusionDisclosure')),
  );

  const mutualExclusionGroup = raw?.mutualExclusionGroup
    ?? raw?.conditionsAndExceptions?.mutualExclusionGroup
    ?? re?.mutualExclusionGroup
    ?? null;
  const supersedes = raw?.supersedes ?? re?.supersedes ?? p2Unit?.supersedes ?? null;
  const siblingUnits = Array.isArray(raw?.siblingUnits) ? [...raw.siblingUnits] : [];
  const extraBlockedOperands = Array.isArray(raw?.extraBlockedOperands)
    ? [...raw.extraBlockedOperands]
    : Array.isArray(raw?.conditionsAndExceptions?.extraBlockedOperands)
      ? [...raw.conditionsAndExceptions.extraBlockedOperands]
      : [];
  const extraRegistrationBlockers = [...new Set([
    ...(Array.isArray(raw?.extraRegistrationBlockers) ? raw.extraRegistrationBlockers : []),
    ...(Array.isArray(re?.extraRegistrationBlockers) ? re.extraRegistrationBlockers : []),
    ...(Array.isArray(re?.extraBlockerIds) ? re.extraBlockerIds : []),
  ].filter((x) => typeof x === 'string' && x.trim()))].sort(cmpStr);
  const nestedRegistrationBlockers = [...new Set([
    ...(Array.isArray(raw?.conditionsAndExceptions?.extraRegistrationBlockers) ? raw.conditionsAndExceptions.extraRegistrationBlockers : []),
  ].filter((x) => typeof x === 'string' && x.trim() && !extraRegistrationBlockers.includes(x.trim())))].sort(cmpStr);

  return {
    isWave5,
    inputPath: inputMeta.path,
    schema: doc.schema ?? null,
    campaign: doc.campaign ?? null,
    raw,
    canonicalQ: doc.campaign === 'supporting-150-expansion-anti3'
      || canonicalQBatchId.test(doc.batchId)
      || (inputMeta.path.includes('supporting-150-expansion-anti3/batches/')
          && canonicalQBatchId.test(path.basename(path.dirname(inputMeta.path)))),
    unitId,
    starId,
    palace,
    p2Unit,
    editorial: raw?.editorial ?? raw?.vietnameseEditorial ?? null,
    sentenceMap: Array.isArray(raw?.sentenceMap) ? raw.sentenceMap : [],
    sourceId,
    explicitFilePath,
    resolvedSourcePath,
    line,
    lineSpan: parsedSpan,
    invalidLineSpan: rawSpan !== null && parsedSpan === null,
    lineSha256,
    fileSha256,
    clause,
    clauseSha256,
    j2ContextLine: raw?.j2ContextLine ?? sp?.j2ContextLine ?? null,
    j2ContextLineSha256: raw?.j2ContextLineSha256 ?? sp?.j2ContextLineSha256 ?? null,
    sourceAuthentication,
    rights,
    sourceClass,
    rawExternalText,
    engineCastControls,
    expectedStatuses,
    selfExclusionDisclosure,
    hasExplicitSelfExclusionKey,
    mutualExclusionGroup,
    supersedes,
    siblingUnits,
    extraBlockedOperands,
    extraRegistrationBlockers,
    nestedRegistrationBlockers,
    odH5PhuMauNoticeRequired: raw?.odH5PhuMauNoticeRequired === true,
    odH5TuTucNoticeRequired: raw?.odH5TuTucNoticeRequired === true,
    j2_604NoticeRequired: raw?.j2_604NoticeRequired === true,
    releaseEligibility: re,
  };
}

function loadV3ReleaseIndex(repoRoot) {
  const v3Path = path.join(repoRoot, 'backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3 = JSON.parse(fs.readFileSync(v3Path, 'utf8'));
  const byUnitId = new Map();
  const byToken = new Map();
  const byCell = new Map();

  for (const cand of v3.candidates ?? []) {
    const uid = unitIdOf(cand.candidateId);
    const parts = uid.split(':');
    const starId = cand.publicContent?.starId ?? (parts[0] === 'M3' ? parts[2] : parts[1]);
    const palace = cand.publicContent?.palace ?? (parts[0] === 'M3' ? parts[1] : parts[2]);
    const entry = Object.freeze({
      unitId: uid,
      candidateId: cand.candidateId,
      starId,
      palace,
      cell: `${starId}:${palace}`,
      publication: cand.publication,
    });
    byUnitId.set(uid, entry);
    byToken.set(cand.candidateId, entry);
    if (!byCell.has(entry.cell)) byCell.set(entry.cell, []);
    byCell.get(entry.cell).push(entry);
  }
  return { byUnitId, byToken, byCell };
}

function validateSourceAndRights(norm, sourceCache, addError) {
  if (norm.sourceAuthentication !== 'UNRESOLVED') {
    addError(
      'SOURCE_AUTHENTICATION_MUST_BE_UNRESOLVED',
      `sourceAuthentication must be "UNRESOLVED", got ${JSON.stringify(norm.sourceAuthentication)}`,
    );
  }
  if (norm.rights !== 'UNRESOLVED') {
    addError(
      'RIGHTS_STATUS_MUST_BE_UNRESOLVED',
      `rights must be "UNRESOLVED", got ${JSON.stringify(norm.rights)}`,
    );
  }

  const combinedSourceTag = [norm.sourceId, norm.explicitFilePath, norm.editorial?.attributionVi]
    .filter(Boolean)
    .join(' ');
  if (
    (typeof norm.sourceClass === 'string' && CLASS_D_CLASS_RE.test(norm.sourceClass.trim()))
    || CLASS_D_SOURCE_RE.test(combinedSourceTag)
  ) {
    addError(
      'CLASS_D_MODERN_COPYRIGHTED_FORBIDDEN',
      `Class D or modern copyrighted source material is forbidden (${norm.sourceClass ?? combinedSourceTag})`,
    );
  }

  const isTanBienOrPdf = TAN_BIEN_ID_RE.test(String(norm.sourceId ?? ''))
    || TAN_BIEN_ID_RE.test(String(norm.explicitFilePath ?? ''))
    || /\.pdf$/i.test(String(norm.explicitFilePath ?? ''));
  if (isTanBienOrPdf) {
    if (
      (typeof norm.clause === 'string' && norm.clause.trim().length > 0)
      || (typeof norm.rawExternalText === 'string' && norm.rawExternalText.trim().length > 0)
      || (typeof norm.explicitFilePath === 'string' && /\.(?:txt|md|pdf)$/i.test(norm.explicitFilePath))
    ) {
      addError(
        'OD_SRC_TB_01_RAW_TEXT_FORBIDDEN',
        'OD-SRC-TB-01 forbids committing or embedding raw Tân Biên / external PDF text; use locator + hash manifest only',
      );
      return null;
    }
  }

  if (!norm.resolvedSourcePath) {
    addError('SOURCE_FILE_MISSING', `No resolvable source file path for source=${JSON.stringify(norm.sourceId)}`);
    return null;
  }

  const loaded = sourceCache.get(norm.resolvedSourcePath);
  if (!loaded.ok) {
    addError(loaded.code, `Source file error for "${loaded.relPath}"`);
    return null;
  }

  if (norm.fileSha256 !== null) {
    if (typeof norm.fileSha256 !== 'string' || !HEX64_RE.test(norm.fileSha256) || norm.fileSha256 !== loaded.sha256) {
      addError(
        'SOURCE_FILE_SHA256_MISMATCH',
        `Expected LF file sha256 ${norm.fileSha256} for ${loaded.relPath}, got ${loaded.sha256}`,
      );
    }
  }

  let locatorLabel = loaded.relPath;
  let verifiedLineSha256 = null;
  let pinnedLocatorText = null;

  if (norm.invalidLineSpan) {
    addError('SOURCE_SPAN_INVALID', `Invalid source span in ${loaded.relPath}`);
  } else if (norm.lineSpan) {
    const { startLine, endLine } = norm.lineSpan;
    if (startLine < 1 || endLine > loaded.lines.length) {
      addError(
        'SOURCE_SPAN_OUT_OF_RANGE',
        `Span ${startLine}-${endLine} out of range (1..${loaded.lines.length}) in ${loaded.relPath}`,
      );
    } else {
      const spanText = loaded.lines.slice(startLine - 1, endLine).join('\n');
      const actualSha = sha256Lf(spanText);
      pinnedLocatorText = spanText;
      verifiedLineSha256 = actualSha;
      locatorLabel = `${norm.sourceId ?? loaded.relPath}:${startLine}-${endLine}`;
      if (typeof norm.lineSha256 !== 'string' || !HEX64_RE.test(norm.lineSha256)) {
        addError('SOURCE_DIGEST_MISSING', `Missing 64-hex span sha256 for ${locatorLabel}`);
      } else if (norm.lineSha256 !== actualSha) {
        addError(
          'SOURCE_SPAN_SHA256_MISMATCH',
          `Span ${locatorLabel} sha256 mismatch: expected ${norm.lineSha256}, actual ${actualSha}`,
        );
      }
    }
  } else if (norm.line !== null && norm.line !== undefined) {
    if (!Number.isInteger(norm.line) || norm.line < 1 || norm.line > loaded.lines.length) {
      addError(
        'SOURCE_LINE_OUT_OF_RANGE',
        `Line ${String(norm.line)} out of range (1..${loaded.lines.length}) in ${loaded.relPath}`,
      );
    } else {
      const lineText = loaded.lines[norm.line - 1];
      const actualSha = sha256Lf(lineText);
      pinnedLocatorText = lineText;
      verifiedLineSha256 = actualSha;
      locatorLabel = `${norm.sourceId ?? loaded.relPath}:${norm.line}`;
      if (typeof norm.lineSha256 !== 'string' || !HEX64_RE.test(norm.lineSha256)) {
        addError('SOURCE_DIGEST_MISSING', `Missing 64-hex line sha256 for ${locatorLabel}`);
      } else if (norm.lineSha256 !== actualSha) {
        addError(
          'SOURCE_LINE_SHA256_MISMATCH',
          `Line ${locatorLabel} sha256 mismatch: expected ${norm.lineSha256}, actual ${actualSha}`,
        );
      }
    }
  } else if (typeof norm.clause === 'string' && norm.clause.trim().length > 0) {
    if (!loaded.text.includes(lf(norm.clause).trim())) {
      addError('SOURCE_CLAUSE_NOT_IN_FILE', `Verbatim clause not found in ${loaded.relPath}`);
    } else {
      verifiedLineSha256 = sha256Lf(norm.clause);
      locatorLabel = `${norm.sourceId ?? loaded.relPath}:clause:${verifiedLineSha256.slice(0, 12)}`;
    }
  } else if (norm.fileSha256 === null) {
    addError('SOURCE_DIGEST_MISSING', `Candidate must bind a verified line, span, fileSha256, or verbatim clause in ${loaded.relPath}`);
  }

  if (pinnedLocatorText !== null && typeof norm.clause === 'string' && norm.clause.trim()
    && !pinnedLocatorText.includes(lf(norm.clause).trim())) {
    addError('SOURCE_CLAUSE_NOT_IN_LOCATOR', `Verbatim clause not found inside ${locatorLabel}`);
  }

  if (norm.clauseSha256 !== null) {
    if (typeof norm.clause !== 'string' || !HEX64_RE.test(String(norm.clauseSha256)) || sha256Lf(norm.clause) !== norm.clauseSha256) {
      addError('CLAUSE_SHA256_MISMATCH', `clauseSha256 mismatch on ${norm.unitId}`);
    }
  }

  if (norm.j2ContextLine !== null) {
    const j2Loaded = sourceCache.get(KNOWN_SOURCE_PATHS.J2);
    if (!j2Loaded.ok || !Number.isInteger(norm.j2ContextLine) || norm.j2ContextLine < 1 || norm.j2ContextLine > j2Loaded.lines.length) {
      addError('SOURCE_CONTEXT_LINE_INVALID', `Invalid j2ContextLine ${String(norm.j2ContextLine)}`);
    } else if (norm.j2ContextLineSha256 !== sha256Lf(j2Loaded.lines[norm.j2ContextLine - 1])) {
      addError('SOURCE_CONTEXT_LINE_SHA256_MISMATCH', `j2ContextLineSha256 mismatch at J2:${norm.j2ContextLine}`);
    }
  }

  return Object.freeze({
    sourceId: norm.sourceId ?? 'FILE',
    filePath: loaded.relPath,
    fileSha256: loaded.sha256,
    line: norm.line ?? null,
    lineSpan: norm.lineSpan ? Object.freeze({ startLine: norm.lineSpan.startLine, endLine: norm.lineSpan.endLine }) : null,
    lineOrClauseSha256: verifiedLineSha256,
    locatorKey: locatorLabel,
  });
}

function validateEditorialFields(norm, addError) {
  const ed = norm.editorial;
  if (!isPlainObject(ed)) {
    addError('EDITORIAL_MISSING', 'Missing 8-field Vietnamese editorial object');
    return;
  }

  // A package's editorial byte pins check integrity, never approval. Keep
  // legacy cohorts readable while requiring both pins for the Q1–Q4 format.
  const fieldPins = norm.raw?.fieldSha256Map;
  const paragraphPins = norm.raw?.paragraphSha256List;
  if (norm.canonicalQ) {
    if (!isPlainObject(fieldPins) || !Array.isArray(paragraphPins)) {
      addError('EDITORIAL_DIGEST_PINS_MISSING', 'Expected fieldSha256Map and paragraphSha256List');
    } else {
      const fields = ['paragraphs', ...EDITORIAL_SCALAR_FIELDS];
      if (Object.keys(fieldPins).length !== fields.length) {
        addError('EDITORIAL_FIELD_DIGEST_KEYS_INVALID', 'Expected exactly the eight editorial field digests');
      }
      for (const field of fields) {
        const value = field === 'paragraphs' && Array.isArray(ed[field]) ? canonicalJson(ed[field]) : ed[field];
        if (typeof value !== 'string' || fieldPins[field] !== sha256Lf(value)) {
          addError('EDITORIAL_FIELD_DIGEST_MISMATCH', `Editorial digest mismatch for ${field}`);
        }
      }
      if (!Array.isArray(ed.paragraphs) || paragraphPins.length !== ed.paragraphs.length
        || ed.paragraphs.some((paragraph, i) => typeof paragraph !== 'string' || paragraphPins[i] !== sha256Lf(paragraph))) {
        addError('EDITORIAL_PARAGRAPH_DIGEST_MISMATCH', 'Paragraph digests must bind every paragraph in order');
      }
    }
  }

  if (!Array.isArray(ed.paragraphs) || ed.paragraphs.length === 0) {
    addError('EDITORIAL_FIELD_INVALID', 'editorial.paragraphs must be a non-empty array of strings');
  } else {
    ed.paragraphs.forEach((p, i) => {
      if (typeof p !== 'string' || !p.trim()) {
        addError('EDITORIAL_FIELD_INVALID', `editorial.paragraphs[${i}] must be a non-empty string`);
        return;
      }
      if (HAN_RE.test(p)) addError('EDITORIAL_HAN_LEAK', `Han characters found in editorial.paragraphs[${i}]`);
      if (INTERNAL_CODE_RE.test(p)) addError('EDITORIAL_INTERNAL_CODE_LEAK', `Internal code leak in editorial.paragraphs[${i}]`);
      const hits = personalPredictionHits(p);
      if (hits.length > 0) {
        addError('EDITORIAL_PERSONAL_PREDICTION_HIT', `personalPredictionHits in editorial.paragraphs[${i}]: ${hits.map((h) => h.kind).join(',')}`);
      }
    });
  }

  for (const field of EDITORIAL_SCALAR_FIELDS) {
    const val = ed[field];
    if (typeof val !== 'string' || !val.trim()) {
      addError('EDITORIAL_FIELD_INVALID', `editorial.${field} must be a non-empty string`);
      continue;
    }
    if (HAN_RE.test(val)) addError('EDITORIAL_HAN_LEAK', `Han characters found in editorial.${field}`);
    if (INTERNAL_CODE_RE.test(val)) addError('EDITORIAL_INTERNAL_CODE_LEAK', `Internal code leak in editorial.${field}`);
    const hits = personalPredictionHits(val);
    if (hits.length > 0) {
      addError('EDITORIAL_PERSONAL_PREDICTION_HIT', `personalPredictionHits in editorial.${field}: ${hits.map((h) => h.kind).join(',')}`);
    }
  }

  if (typeof ed.relationNoticeVi === 'string') {
    const secProblem = sectionNoticeProblem({ palace: norm.palace, relationNoticeVi: ed.relationNoticeVi });
    if (secProblem !== null) {
      addError(secProblem, `OD-H5 section notice required for palace "${norm.palace}"`);
    }
    if (norm.odH5PhuMauNoticeRequired && sectionNoticeProblem({ palace: 'phu_mau', relationNoticeVi: ed.relationNoticeVi }) !== null) {
      addError('SECTION_SCOPE_NOTICE_MISSING', 'Flagged odH5PhuMauNoticeRequired=true but Phụ Mẫu notice is missing');
    }
    if (norm.odH5TuTucNoticeRequired && sectionNoticeProblem({ palace: 'tu_tuc', relationNoticeVi: ed.relationNoticeVi }) !== null) {
      addError('SECTION_SCOPE_NOTICE_MISSING', 'Flagged odH5TuTucNoticeRequired=true but Tử Tức notice is missing');
    }
    if (norm.palace === 'tu_tuc' || norm.j2_604NoticeRequired) {
      const j604Problem = j2_604NoticeProblem({
        starId: norm.unitId,
        contentDigest: 'none',
        publicContent: { palace: 'tu_tuc', relationNoticeVi: ed.relationNoticeVi },
      });
      if (j604Problem !== null) {
        addError(j604Problem, `J2:604 companion notice required on ${norm.unitId}`);
      }
    }
  }
}

function validateSemanticsAndWitnesses(norm, liveActive, chartCache, addError) {
  const p2Unit = norm.p2Unit;
  if (!isPlainObject(p2Unit)) {
    addError('P2_UNIT_MISSING', 'Missing p2Unit semantic definition');
    return null;
  }
  if (p2Unit.unitId !== norm.unitId || p2Unit.starId !== norm.starId || p2Unit.palace !== norm.palace) {
    addError('P2_UNIT_IDENTITY_MISMATCH', 'p2Unit (unitId, starId, palace) must match candidate identity');
  }
  if (typeof norm.palace !== 'string' || !VALID_FUNCTIONAL_PALACES.has(norm.palace)) {
    addError('INVALID_FUNCTIONAL_PALACE', `Invalid functional palace "${String(norm.palace)}"`);
  }

  const rawReq = p2Unit.requiredDecisions;
  if (!Array.isArray(rawReq) || rawReq.length === 0 || rawReq.some((d) => typeof d !== 'string' || !d.trim())) {
    addError('REQUIRED_DECISIONS_MISSING', 'p2Unit.requiredDecisions must be a non-empty array of decision keys');
    return null;
  }
  const unknownKeys = rawReq.filter((k) => !REACHABLE_SUPPORTING_SET.has(k));
  if (unknownKeys.length > 0) {
    addError(
      'UNKNOWN_OR_NON_SUPPORTING_DECISION_KEY',
      `Unsupported decision key(s) in p2Unit.requiredDecisions: ${unknownKeys.join(', ')}`,
    );
  }

  const requiredDecisions = [...new Set(rawReq)].sort(cmpStr);
  const effectiveRequiredDecisions = expandDecisionPrerequisites(requiredDecisions);

  const leaves = collectPredicateLeaves(p2Unit.predicate);
  if (leaves.length === 0) {
    addError('EMPTY_PREDICATE_TREE', 'p2Unit.predicate contains no evaluatable leaves');
  }

  const hasUnresolvedLeaf = leaves.some((l) => l.op === 'unresolved');
  const allPathsUnresolved = allPathsHitUnresolved(p2Unit.predicate);
  const effSet = new Set(effectiveRequiredDecisions);

  if (FORBIDDEN_BRIGHTNESS_SET.has(norm.starId) && requiredDecisions.includes(DK.SUP_BR)) {
    addError(
      'FORBIDDEN_BRIGHTNESS_5_VIOLATION',
      `Star "${norm.starId}" is in FORBIDDEN_BRIGHTNESS_5 and must never declare ${DK.SUP_BR}`,
    );
  }

  const cohostStars = new Set();
  for (const leaf of leaves) {
    if (leaf.op === 'supgrp_cohost' && Array.isArray(leaf.stars)) {
      for (const s of leaf.stars) if (typeof s === 'string') cohostStars.add(s);
    }
  }

  let needsSelfExclusionDisclosure = false;
  let strictWaveSelfExclusionRequired = false;
  const isStrictSelfExclusionWave = norm.isWave5 || norm.schema === 'b3.supporting-wave15-prepared-cohorts/1';

  for (const leaf of leaves) {
    if (leaf.op === 'brightness') {
      const leafStar = leaf.star ?? leaf.starId;
      if (FORBIDDEN_BRIGHTNESS_SET.has(leafStar) || FORBIDDEN_BRIGHTNESS_SET.has(norm.starId)) {
        addError(
          'FORBIDDEN_BRIGHTNESS_5_VIOLATION',
          `FORBIDDEN_BRIGHTNESS_5 star "${leafStar ?? norm.starId}" must never appear in a brightness leaf`,
        );
      }
      if (!effSet.has(DK.SUP_BR)) {
        addError('PREDICATE_DECISION_DECLARATION_MISSING', `brightness leaf requires ${DK.SUP_BR}`);
      }
    } else if (leaf.op === 'supctx_zone_tail') {
      if (!effSet.has(DK.SUP_ZONE)) {
        addError('PREDICATE_DECISION_DECLARATION_MISSING', `supctx_zone_tail leaf requires ${DK.SUP_ZONE}`);
      }
      if (leaf.mode !== 'adverse_only' && !effSet.has(DK.SUP_EX1)) {
        addError('PREDICATE_DECISION_DECLARATION_MISSING', `supctx_zone_tail exclusion leaf requires ${DK.SUP_EX1}`);
      }
    } else if (leaf.op === 'supctx_solo' && !effSet.has(DK.SUP_SOLO)) {
      addError('PREDICATE_DECISION_DECLARATION_MISSING', `supctx_solo leaf requires ${DK.SUP_SOLO}`);
    } else if (leaf.op === 'supctx_xiangsheng' && !effSet.has(DK.SUP_XIANGSHENG)) {
      addError('PREDICATE_DECISION_DECLARATION_MISSING', `supctx_xiangsheng leaf requires ${DK.SUP_XIANGSHENG}`);
    } else if (leaf.op === 'supgrp_cohost' && !effSet.has(DK.SUP_GRP)) {
      addError('PREDICATE_DECISION_DECLARATION_MISSING', `supgrp_cohost leaf requires ${DK.SUP_GRP}`);
    } else if (leaf.op === 'supset_ji' || leaf.op === 'supset_sisha' || leaf.op === 'supset_sha') {
      const expectedKey = leaf.op === 'supset_ji' ? DK.SUP_JI : leaf.op === 'supset_sisha' ? DK.SUP_SISHA : DK.SUP_SHA;
      if (!effSet.has(expectedKey)) {
        addError('PREDICATE_DECISION_DECLARATION_MISSING', `${leaf.op} leaf requires ${expectedKey}`);
      }
      if (leaf.hostStarId !== norm.starId) {
        addError('SUPSET_SELF_EXCLUSION_HOST_MISMATCH', `${leaf.op}.hostStarId must equal "${norm.starId}"`);
      }
      if (cohostStars.size > 0) {
        const declaredCohosts = new Set(Array.isArray(leaf.cohostStarIds) ? leaf.cohostStarIds : []);
        for (const peer of cohostStars) {
          if (peer !== norm.starId && !declaredCohosts.has(peer)) {
            addError('SUPSET_SELF_EXCLUSION_COHOST_MISSING', `${leaf.op}.cohostStarIds must include co-host peer "${peer}"`);
          }
        }
      }

      const involvedStars = [norm.starId, ...cohostStars];
      if (leaf.op === 'supset_ji') {
        if (involvedStars.some((s) => SUPSET_JI_B_PRIME.includes(s))) needsSelfExclusionDisclosure = true;
        if (isStrictSelfExclusionWave && involvedStars.some((s) => SUPSET_JI_OVERLAP_STARS.has(s))) {
          needsSelfExclusionDisclosure = true;
          strictWaveSelfExclusionRequired = true;
        }
      } else if (leaf.op === 'supset_sisha') {
        if (involvedStars.some((s) => SUPSET_SISHA_EXACT_STARS.has(s))) {
          needsSelfExclusionDisclosure = true;
          if (isStrictSelfExclusionWave) strictWaveSelfExclusionRequired = true;
        }
      } else if (leaf.op === 'supset_sha') {
        if (involvedStars.some((s) => SUPSET_SISHA_EXACT_STARS.has(s))) needsSelfExclusionDisclosure = true;
        if (isStrictSelfExclusionWave && involvedStars.some((s) => SUPSET_SHA_OVERLAP_STARS.has(s))) {
          needsSelfExclusionDisclosure = true;
          strictWaveSelfExclusionRequired = true;
        }
      }
    }
  }

  if (norm.schema === 'b3.supporting-wave15-prepared-cohorts/1' && ['ta_phu', 'van_xuong', 'loc_ton'].includes(norm.starId)) {
    needsSelfExclusionDisclosure = true;
    strictWaveSelfExclusionRequired = true;
  }

  if (norm.hasExplicitSelfExclusionKey || needsSelfExclusionDisclosure) {
    const disclosedVi = norm.selfExclusionDisclosure?.disclosedVi;
    const hasValidStructDisclosure = typeof disclosedVi === 'string' && disclosedVi.trim().length > 0;
    if (norm.selfExclusionDisclosure !== null && norm.selfExclusionDisclosure !== undefined) {
      if (!hasValidStructDisclosure) {
        addError('SELF_EXCLUSION_DISCLOSURE_MISSING', 'selfExclusionDisclosure.disclosedVi must be a non-empty Vietnamese string');
      } else if (HAN_RE.test(disclosedVi) || INTERNAL_CODE_RE.test(disclosedVi)) {
        addError('SELF_EXCLUSION_DISCLOSURE_HAN_OR_CODE_LEAK', 'selfExclusionDisclosure.disclosedVi contains Han or internal code leak');
      }
    } else if (norm.hasExplicitSelfExclusionKey) {
      addError('SELF_EXCLUSION_DISCLOSURE_MISSING', `Missing mandatory selfExclusionDisclosure.disclosedVi on ${norm.unitId}`);
    } else if (strictWaveSelfExclusionRequired) {
      const hasAppliedFlag = norm.raw?.conditionsAndExceptions?.selfExclusionApplied === true;
      const proseBlob = isPlainObject(norm.editorial)
        ? [...(norm.editorial.paragraphs ?? []), ...EDITORIAL_SCALAR_FIELDS.map((f) => norm.editorial[f] ?? '')].join(' ')
        : '';
      if (!hasAppliedFlag || !SELF_EXCLUSION_PROSE_RE.test(proseBlob)) {
        addError('SELF_EXCLUSION_DISCLOSURE_MISSING', `Missing mandatory selfExclusionDisclosure.disclosedVi on ${norm.unitId}`);
      }
    } else if (needsSelfExclusionDisclosure) {
      const proseBlob = isPlainObject(norm.editorial)
        ? [...(norm.editorial.paragraphs ?? []), ...EDITORIAL_SCALAR_FIELDS.map((f) => norm.editorial[f] ?? '')].join(' ')
        : '';
      if (!SELF_EXCLUSION_PROSE_RE.test(proseBlob)) {
        addError('SELF_EXCLUSION_DISCLOSURE_MISSING', `Missing self-exclusion disclosure on ${norm.unitId}`);
      }
    }
  }

  if (!isPlainObject(norm.engineCastControls) || Object.keys(norm.engineCastControls).length === 0) {
    addError('WITNESS_CONTROLS_MISSING', 'engineCastControls must be a non-empty object with positive and negative witnesses');
    return null;
  }

  const missingDecisions = effectiveRequiredDecisions.filter((k) => !liveActive.has(k));
  const liveStatuses = {};
  const offlineStatuses = {};
  const witnessCharts = [];

  for (const ctrlKey of Object.keys(norm.engineCastControls).sort(cmpStr)) {
    const ctrl = norm.engineCastControls[ctrlKey];
    let castInput = ctrl;
    if (norm.canonicalQ) {
      const input = ctrl?.input ?? ctrl;
      const parsed = validateChartInput(input);
      if (![1, -1].includes(input?.gender) || !parsed.ok) {
        addError('WITNESS_PUBLIC_INPUT_INVALID', `Control "${ctrlKey}" fails the public chart input contract`);
        continue;
      }
      castInput = parsed.value;
    }
    const cast = chartCache.cast(castInput);
    const chart = cast?.chart;
    if (!chart?.ok) {
      addError('WITNESS_CHART_CAST_FAILED', `Failed to cast witness control "${ctrlKey}"`);
      continue;
    }
    witnessCharts.push({ ctrlKey, chart });

    const pal = chart.palaces.find((p) => p.functionId === norm.palace);
    if (!pal) {
      addError('WITNESS_PALACE_MISSING', `Palace "${norm.palace}" missing on witness "${ctrlKey}"`);
      continue;
    }
    if (isPlainObject(ctrl)) {
      if (ctrl.branchId !== undefined && pal.branchId !== ctrl.branchId) {
        addError('WITNESS_GEOMETRY_MISMATCH', `Witness "${ctrlKey}" branchId=${pal.branchId}, expected ${ctrl.branchId}`);
      }
      if (ctrl.branchName !== undefined && pal.branchName !== ctrl.branchName) {
        addError('WITNESS_GEOMETRY_MISMATCH', `Witness "${ctrlKey}" branchName="${pal.branchName}", expected "${ctrl.branchName}"`);
      }
      if (ctrl.hostPresent !== undefined) {
        const present = (pal.stars ?? []).some((s) => s.starId === norm.starId);
        if (present !== ctrl.hostPresent) {
          addError('WITNESS_GEOMETRY_MISMATCH', `Witness "${ctrlKey}" hostPresent=${present}, expected ${ctrl.hostPresent}`);
        }
      }
    }

    const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: liveActive });
    liveStatuses[ctrlKey] = liveRes.status;
    if (missingDecisions.length > 0 && liveRes.status !== 'UNRESOLVED') {
      addError(
        'LIVE_AUTHORITY_DID_NOT_FAIL_CLOSED',
        `Witness "${ctrlKey}" evaluated to "${liveRes.status}" despite inactive required decisions: ${missingDecisions.join(', ')}`,
      );
    }

    const offlineRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: OFFLINE_ALL_SUPPORTING_KEYS });
    offlineStatuses[ctrlKey] = offlineRes.status;

    const expected = isPlainObject(norm.expectedStatuses)
      ? norm.expectedStatuses[ctrlKey]
      : (isPlainObject(ctrl) ? (ctrl.expectedStatus ?? ctrl.expectedSimStatus ?? ctrl.expectedEvaluatorStatus) : undefined);
    if (expected !== undefined && offlineRes.status !== expected) {
      addError(
        'OFFLINE_WITNESS_EXPECTED_STATUS_MISMATCH',
        `Offline witness "${ctrlKey}" evaluated to "${offlineRes.status}", expected "${expected}"`,
      );
    }
  }

  const offlineValues = Object.values(offlineStatuses);
  const hasNegativeWitness = offlineValues.some((s) => s === 'NO_MATCH' || s === 'EXCLUDED');
  if (!hasNegativeWitness) {
    addError('MISSING_NEGATIVE_WITNESS', `Candidate ${norm.unitId} must provide at least one NO_MATCH or EXCLUDED negative witness`);
  }

  let hasPositiveOrExpectedUnresolvedWitness = false;
  const hasHostUnresolved = witnessCharts.some(({ ctrlKey, chart }) => {
    if (offlineStatuses[ctrlKey] !== 'UNRESOLVED') return false;
    const pal = chart.palaces.find((p) => p.functionId === norm.palace);
    return Boolean(pal && (pal.stars ?? []).some((s) => s.starId === norm.starId));
  });
  if (allPathsUnresolved) {
    if (offlineValues.includes('MATCH')) {
      addError('UNRESOLVED_LEAF_EVALUATED_MATCH', `Candidate ${norm.unitId} has an unconditional unresolved leaf and must never evaluate to MATCH`);
    }
    hasPositiveOrExpectedUnresolvedWitness = hasHostUnresolved;
    if (!hasHostUnresolved) {
      addError(
        'MISSING_UNRESOLVED_HOST_WITNESS',
        `Candidate ${norm.unitId} (allPathsUnresolved=true) must provide a host-present UNRESOLVED witness`,
      );
    }
  } else if (hasUnresolvedLeaf) {
    hasPositiveOrExpectedUnresolvedWitness = offlineValues.includes('MATCH') || hasHostUnresolved;
    if (!hasPositiveOrExpectedUnresolvedWitness) {
      addError(
        'MISSING_UNRESOLVED_HOST_WITNESS',
        `Candidate ${norm.unitId} (hasUnresolvedLeaf=true) must provide a MATCH or host-present UNRESOLVED witness`,
      );
    }
  } else {
    hasPositiveOrExpectedUnresolvedWitness = offlineValues.includes('MATCH');
    if (!hasPositiveOrExpectedUnresolvedWitness) {
      addError('MISSING_POSITIVE_MATCH_WITNESS', `Candidate ${norm.unitId} must provide at least one MATCH positive witness`);
    }
  }

  return {
    requiredDecisions,
    effectiveRequiredDecisions,
    missingDecisions,
    hasUnresolvedLeaf,
    allPathsUnresolved,
    witnessCharts,
    liveAuthorityEvaluation: Object.freeze({
      status: Object.values(liveStatuses).every((s) => s === 'UNRESOLVED') ? 'UNRESOLVED' : 'EVALUATED_UNDER_ACTIVE_AUTHORITY',
      byControl: Object.freeze(liveStatuses),
    }),
    offlineWitnessConsistency: Object.freeze({
      label: 'OFFLINE_STRUCTURAL_WITNESS_CONSISTENCY_NOT_AUTHORITY',
      promotionAuthorized: false,
      consistent: hasNegativeWitness && hasPositiveOrExpectedUnresolvedWitness,
      hasUnresolvedLeaf,
      allPathsUnresolved,
      byControl: Object.freeze(offlineStatuses),
    }),
  };
}

function sameStringSet(a = [], b = []) {
  const sa = new Set(a);
  const sb = new Set(b);
  return sa.size === sb.size && [...sa].every((x) => sb.has(x));
}

function arePredicatesStructurallyDisjoint(candA, candB) {
  const leavesA = collectPredicateLeaves(candA.p2Unit?.predicate);
  const leavesB = collectPredicateLeaves(candB.p2Unit?.predicate);

  const sexA = leavesA.find((l) => l.op === 'native_sex')?.sex;
  const sexB = leavesB.find((l) => l.op === 'native_sex')?.sex;
  if (sexA && sexB && sexA !== sexB) return true;

  for (const la of leavesA) {
    if (la.op === 'supctx_zone_tail') {
      const aAdverse = la.mode === 'adverse_only';
      for (const lb of leavesB) {
        if (
          lb.op === 'supctx_zone_tail'
          && la.target === lb.target
          && la.verb === lb.verb
          && aAdverse !== (lb.mode === 'adverse_only')
          && sameStringSet(la.tailStars, lb.tailStars)
        ) {
          return true;
        }
      }
    }
    if (la.op === 'supset_ji' || la.op === 'supset_sisha' || la.op === 'supset_sha') {
      const aPositive = la.mode === 'condition' || la.mode === 'positive' || la.mode === 'adverse_only';
      for (const lb of leavesB) {
        if (
          lb.op === la.op
          && la.target === lb.target
          && aPositive !== (lb.mode === 'condition' || lb.mode === 'positive' || lb.mode === 'adverse_only')
        ) {
          return true;
        }
      }
    }
    if (la.op === 'brightness' && Array.isArray(la.grades)) {
      for (const lb of leavesB) {
        if (
          lb.op === 'brightness'
          && la.target === lb.target
          && (la.star ?? la.starId) === (lb.star ?? lb.starId)
          && Array.isArray(lb.grades)
          && la.grades.every((g) => !lb.grades.includes(g))
        ) {
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * Classify whether a cohort's declared contract decisions are present vs whether
 * it is genuinely eligible for post-authority registration/release (zero
 * unresolved predicate leaves, blocked operands, or extra registration blockers).
 */
export function classifyPostAuthorityEligibility({
  effectiveRequiredDecisions = [],
  missingDecisions = [],
  hasUnresolvedLeaf = false,
  extraBlockedOperands = [],
  extraRegistrationBlockers = [],
  nestedRegistrationBlockers = [],
} = {}) {
  const contractDecisionsUnlocked =
    Array.isArray(effectiveRequiredDecisions)
    && effectiveRequiredDecisions.length > 0
    && Array.isArray(missingDecisions)
    && missingDecisions.length === 0;
  const releaseEligiblePostAuthority =
    contractDecisionsUnlocked
    && !hasUnresolvedLeaf
    && Array.isArray(extraBlockedOperands)
    && extraBlockedOperands.length === 0
    && Array.isArray(extraRegistrationBlockers)
    && extraRegistrationBlockers.length === 0
    && Array.isArray(nestedRegistrationBlockers)
    && nestedRegistrationBlockers.length === 0;
  return Object.freeze({
    contractDecisionsUnlocked,
    authorityUnlocked: contractDecisionsUnlocked,
    releaseEligiblePostAuthority,
  });
}

/**
 * Run deterministic, fail-closed fast-lane preflight across Wave 5 batches and/or prepared cohort JSON files.
 */
export function preflightSupportingBatches(options = {}) {
  const repoRoot = options.repoRoot ? path.resolve(options.repoRoot) : DEFAULT_REPO_ROOT;
  const auth = resolvePreflightAuthority(repoRoot, options);
  const chartCache = options.chartCache ?? createChartCastCache();
  const sourceCache = createSourceFileCache(repoRoot);
  const v3Index = loadV3ReleaseIndex(repoRoot);

  const rawInputs = options.inputs !== undefined
    ? options.inputs
    : (Array.isArray(options.inlineBatches) && options.inlineBatches.length > 0 ? [] : DEFAULT_FAST_LANE_INPUTS);
  if (!Array.isArray(rawInputs)) {
    throw new Error('INVALID_PREFLIGHT_INPUTS: inputs must be an array of paths');
  }

  const loadedDocs = [];
  const globalErrors = [];

  for (const rawPath of rawInputs) {
    const rel = normalizeRepoRelPath(repoRoot, rawPath);
    if (!rel) {
      globalErrors.push({ code: 'INPUT_PATH_INVALID', unitId: null, inputPath: String(rawPath), detail: 'Path outside repoRoot or empty' });
      continue;
    }
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
      globalErrors.push({ code: 'INPUT_FILE_MISSING', unitId: null, inputPath: rel, detail: `Input file not found: ${rel}` });
      continue;
    }
    const rawText = lf(fs.readFileSync(abs, 'utf8'));
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      globalErrors.push({ code: 'INPUT_JSON_MALFORMED', unitId: null, inputPath: rel, detail: err.message });
      continue;
    }
    loadedDocs.push({
      path: rel,
      lfSha256: sha256Lf(rawText),
      doc: parsed,
    });
  }

  if (Array.isArray(options.inlineBatches)) {
    options.inlineBatches.forEach((entry, idx) => {
      const doc = isPlainObject(entry?.document) ? entry.document : entry;
      const label = typeof entry?.label === 'string' && entry.label.trim() ? entry.label.trim() : `<inline:${idx}>`;
      const serialized = `${canonicalJson(doc)}\n`;
      loadedDocs.push({
        path: label,
        lfSha256: sha256Lf(serialized),
        doc,
      });
    });
  }

  loadedDocs.sort((a, b) => cmpStr(a.path, b.path));

  const normalizedList = [];
  const inputSummaries = [];

  for (const item of loadedDocs) {
    const { doc, path: docPath, lfSha256 } = item;
    if (!isPlainObject(doc)) {
      globalErrors.push({ code: 'BATCH_SCHEMA_INVALID', unitId: null, inputPath: docPath, detail: 'Batch root must be a JSON object' });
      continue;
    }
    if (doc.registeredInV3Release === true) {
      globalErrors.push({ code: 'BATCH_CLAIMS_REGISTERED_IN_V3_RELEASE', unitId: null, inputPath: docPath, detail: 'registeredInV3Release must be false' });
    }
    if (doc.interpretationAllowed === true) {
      globalErrors.push({ code: 'BATCH_CLAIMS_INTERPRETATION_ALLOWED', unitId: null, inputPath: docPath, detail: 'interpretationAllowed must be false' });
    }
    if (typeof doc.publication === 'string' && doc.publication.toUpperCase() === 'RELEASED') {
      globalErrors.push({ code: 'BATCH_CLAIMS_RELEASED_STATUS', unitId: null, inputPath: docPath, detail: 'Batch must remain WITHHELD' });
    }
    if (typeof doc.status === 'string' && doc.status.toUpperCase() === 'RELEASED') {
      globalErrors.push({ code: 'BATCH_CLAIMS_RELEASED_STATUS', unitId: null, inputPath: docPath, detail: 'Batch status cannot be RELEASED' });
    }

    const rows = Array.isArray(doc.candidates)
      ? doc.candidates
      : Array.isArray(doc.cohorts)
        ? doc.cohorts
        : Array.isArray(doc.group1AuthoredToanThuQaQ1bCandidates)
          ? doc.group1AuthoredToanThuQaQ1bCandidates
          : null;
    if (!rows) {
      globalErrors.push({ code: 'BATCH_CANDIDATES_MISSING', unitId: null, inputPath: docPath, detail: 'Expected candidates[] or cohorts[] array' });
      continue;
    }
    if (Number.isInteger(doc.count) && doc.count !== rows.length) {
      globalErrors.push({ code: 'BATCH_COUNT_MISMATCH', unitId: null, inputPath: docPath, detail: `count=${doc.count} != rows=${rows.length}` });
    }

    rows.forEach((r, idx) => {
      normalizedList.push(normalizeCandidate(r, doc, { path: docPath, lfSha256 }, idx));
    });

    inputSummaries.push(Object.freeze({
      path: docPath,
      lfSha256,
      schema: doc.schema ?? null,
      inputKind: Array.isArray(doc.candidates) ? 'WAVE5_RELEASE_BATCH' : 'PREPARED_COHORT_PACKAGE',
      candidateCount: rows.length,
    }));
  }

  const candidateReports = [];
  const allErrors = [...globalErrors];
  const conflicts = [];
  const seenUnitIds = new Map();

  for (const norm of normalizedList) {
    const candErrors = [];
    const addError = (code, detail) => {
      const entry = Object.freeze({ code, unitId: norm.unitId, inputPath: norm.inputPath, detail });
      candErrors.push(entry);
      allErrors.push(entry);
    };

    let candidateToken = null;
    try {
      candidateToken = tokenOf(norm.unitId);
    } catch {
      addError('INVALID_UNIT_ID', `Non-canonical V3 unitId "${String(norm.unitId)}"`);
    }

    const pub = norm.releaseEligibility?.publication ?? norm.raw?.publication ?? 'WITHHELD';
    if (typeof pub !== 'string' || pub.toUpperCase() !== 'WITHHELD') {
      addError('CANDIDATE_CLAIMS_RELEASED_STATUS', `Candidate publication must be WITHHELD, got ${JSON.stringify(pub)}`);
    }
    if (norm.releaseEligibility?.registeredInV3Release === true || norm.raw?.registeredInV3Release === true) {
      addError('CANDIDATE_CLAIMS_REGISTERED_IN_V3_RELEASE', 'Candidate registeredInV3Release must be false');
    }
    if (norm.raw?.registrationStatus !== undefined && norm.raw.registrationStatus !== 'NOT_REGISTERED') {
      addError('CANDIDATE_REGISTRATION_STATUS_INVALID', `Expected NOT_REGISTERED, got "${String(norm.raw.registrationStatus)}"`);
    }
    if (norm.releaseEligibility?.interpretationAllowed === true || norm.raw?.interpretationAllowed === true) {
      addError('CANDIDATE_CLAIMS_INTERPRETATION_ALLOWED', 'Candidate interpretationAllowed must be false');
    }
    if (norm.releaseEligibility?.promotionAuthorized === true || norm.raw?.promotionAuthorized === true) {
      addError('CANDIDATE_CLAIMS_PROMOTION_AUTHORIZED', 'Input candidate must never pre-authorize promotion');
    }

    if (seenUnitIds.has(norm.unitId)) {
      const prevPath = seenUnitIds.get(norm.unitId);
      conflicts.push(Object.freeze({
        code: 'DUPLICATE_UNIT_ID_IN_BATCH',
        cell: `${norm.starId}:${norm.palace}`,
        unitIds: Object.freeze([norm.unitId]),
        detail: `Duplicate unitId "${norm.unitId}" across "${prevPath}" and "${norm.inputPath}"`,
      }));
    } else {
      seenUnitIds.set(norm.unitId, norm.inputPath);
    }

    const v3Exact = v3Index.byUnitId.get(norm.unitId) ?? (candidateToken ? v3Index.byToken.get(candidateToken) : null);
    if (v3Exact) {
      conflicts.push(Object.freeze({
        code: 'V3_RELEASE_UNIT_ID_COLLISION',
        cell: v3Exact.cell,
        unitIds: Object.freeze([norm.unitId]),
        detail: `unitId "${norm.unitId}" (${v3Exact.candidateId}) already exists in v3-release.v1.json with publication="${v3Exact.publication}"`,
      }));
    }

    const cell = `${norm.starId}:${norm.palace}`;
    const v3CellEntries = v3Index.byCell.get(cell) ?? [];
    for (const existing of v3CellEntries) {
      if (existing.unitId === norm.unitId) continue;
      if (existing.publication === 'released') {
        conflicts.push(Object.freeze({
          code: 'V3_RELEASED_CELL_OVERLAP',
          cell,
          unitIds: Object.freeze([norm.unitId, existing.unitId].sort(cmpStr)),
          detail: `Cell "${cell}" already has RELEASED unit "${existing.unitId}" in v3-release.v1.json`,
        }));
      } else {
        conflicts.push(Object.freeze({
          code: 'V3_REGISTERED_WITHHELD_CELL_OVERLAP',
          cell,
          unitIds: Object.freeze([norm.unitId, existing.unitId].sort(cmpStr)),
          detail: `Cell "${cell}" already has REGISTERED_WITHHELD unit "${existing.unitId}" in v3-release.v1.json${norm.supersedes === existing.unitId ? ' (declared supersedes)' : ''}`,
        }));
      }
    }

    const sourceSummary = validateSourceAndRights(norm, sourceCache, addError);
    validateEditorialFields(norm, addError);
    const sem = validateSemanticsAndWitnesses(norm, auth.liveActive, chartCache, addError);

    const requiredDecisions = sem?.requiredDecisions ?? [];
    const effectiveRequiredDecisions = sem?.effectiveRequiredDecisions ?? [];
    const missingDecisions = sem?.missingDecisions ?? effectiveRequiredDecisions;
    const hasUnresolvedLeaf = sem?.hasUnresolvedLeaf ?? false;
    const sortedExtraBlockedOperands = [...norm.extraBlockedOperands].sort(cmpStr);
    const sortedExtraRegistrationBlockers = [...norm.extraRegistrationBlockers].sort(cmpStr);
    const {
      contractDecisionsUnlocked,
      authorityUnlocked,
      releaseEligiblePostAuthority,
    } = classifyPostAuthorityEligibility({
      effectiveRequiredDecisions,
      missingDecisions,
      hasUnresolvedLeaf,
      extraBlockedOperands: sortedExtraBlockedOperands,
      extraRegistrationBlockers: sortedExtraRegistrationBlockers,
      nestedRegistrationBlockers: norm.nestedRegistrationBlockers,
    });

    const editorialDigestSha256 = isPlainObject(norm.editorial) ? sha256Lf(canonicalJson(norm.editorial)) : null;
    const p2UnitDigestSha256 = isPlainObject(norm.p2Unit) ? sha256Lf(canonicalJson(norm.p2Unit)) : null;
    const candidateDigestSha256 = sha256Lf(canonicalJson({
      unitId: norm.unitId,
      starId: norm.starId,
      palace: norm.palace,
      sourceProvenance: sourceSummary,
      editorialDigestSha256,
      p2UnitDigestSha256,
    }));

    const blockers = [
      ...missingDecisions.map((k) => `AWAITING_OWNER_ADOPTION:${k}`),
      ...norm.extraBlockedOperands.map((op) => `EXTRA_UNRESOLVED_OPERAND:${op}`),
      ...norm.extraRegistrationBlockers.map((b) => `EXTRA_REGISTRATION_BLOCKER:${b}`),
      ...(hasUnresolvedLeaf ? ['HAS_UNRESOLVED_PREDICATE_LEAF'] : []),
      ...candErrors.map((e) => `VALIDATION_ERROR:${e.code}`),
    ];

    candidateReports.push({
      norm,
      witnessCharts: sem?.witnessCharts ?? [],
      report: {
        unitId: norm.unitId,
        candidateToken,
        inputPath: norm.inputPath,
        starId: norm.starId,
        palace: norm.palace,
        cell,
        publication: 'WITHHELD',
        registeredInV3Release: false,
        interpretationAllowed: false,
        sourceAuthentication: norm.sourceAuthentication ?? 'INVALID',
        rights: norm.rights ?? 'INVALID',
        sourceProvenanceSummary: sourceSummary,
        mutualExclusionGroup: norm.mutualExclusionGroup,
        supersedes: norm.supersedes,
        siblingUnits: [...norm.siblingUnits].sort(cmpStr),
        requiredDecisions,
        effectiveRequiredDecisions,
        missingDecisions,
        contractDecisionsUnlocked,
        authorityUnlocked,
        releaseEligiblePostAuthority,
        hasUnresolvedLeaf,
        extraBlockedOperands: sortedExtraBlockedOperands,
        extraRegistrationBlockers: sortedExtraRegistrationBlockers,
        nestedRegistrationBlockers: norm.nestedRegistrationBlockers,
        liveAuthorityEvaluation: sem?.liveAuthorityEvaluation ?? Object.freeze({ status: 'INVALID', byControl: Object.freeze({}) }),
        offlineWitnessConsistency: sem?.offlineWitnessConsistency ?? Object.freeze({
          label: 'OFFLINE_STRUCTURAL_WITNESS_CONSISTENCY_NOT_AUTHORITY',
          promotionAuthorized: false,
          consistent: false,
          hasUnresolvedLeaf: false,
          byControl: Object.freeze({}),
        }),
        editorialDigestSha256,
        p2UnitDigestSha256,
        candidateDigestSha256,
        validationErrors: candErrors,
        preflightOk: candErrors.length === 0,
        blockers,
      },
    });
  }

  // Mutual exclusion groups
  const byGroup = new Map();
  for (const item of candidateReports) {
    const g = item.report.mutualExclusionGroup;
    if (typeof g === 'string' && g.trim()) {
      if (!byGroup.has(g)) byGroup.set(g, []);
      byGroup.get(g).push(item);
    }
  }
  for (const [groupKey, members] of [...byGroup.entries()].sort((a, b) => cmpStr(a[0], b[0]))) {
    if (members.length > 1) {
      const unitIds = members.map((m) => m.report.unitId).sort(cmpStr);
      conflicts.push(Object.freeze({
        code: 'MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT',
        cell: members[0].report.cell,
        unitIds: Object.freeze(unitIds),
        detail: `Multiple candidates in mutualExclusionGroup "${groupKey}": ${unitIds.join(', ')}`,
      }));
    }
  }

  // Non-disjoint candidates on the same (cell + sourceLine/locator)
  const byCellAndLocator = new Map();
  for (const item of candidateReports) {
    const loc = item.report.sourceProvenanceSummary?.locatorKey;
    if (!loc) continue;
    const key = `${item.report.cell}|${loc}`;
    if (!byCellAndLocator.has(key)) byCellAndLocator.set(key, []);
    byCellAndLocator.get(key).push(item);
  }

  for (const [cellLocKey, group] of [...byCellAndLocator.entries()].sort((a, b) => cmpStr(a[0], b[0]))) {
    if (group.length < 2) continue;
    const sortedGroup = [...group].sort((a, b) => cmpStr(a.report.unitId, b.report.unitId));
    const pooledCharts = sortedGroup.flatMap((g) => g.witnessCharts.map((w) => ({ owner: g.report.unitId, ctrlKey: w.ctrlKey, chart: w.chart })));

    for (let i = 0; i < sortedGroup.length; i += 1) {
      for (let j = i + 1; j < sortedGroup.length; j += 1) {
        const a = sortedGroup[i];
        const b = sortedGroup[j];
        if (a.report.unitId === b.report.unitId) continue;

        let doubleMatchWitness = null;
        for (const wc of pooledCharts) {
          const resA = evaluateSupportingPendingUnit({ p2Unit: a.norm.p2Unit, chart: wc.chart, active: OFFLINE_ALL_SUPPORTING_KEYS });
          const resB = evaluateSupportingPendingUnit({ p2Unit: b.norm.p2Unit, chart: wc.chart, active: OFFLINE_ALL_SUPPORTING_KEYS });
          if (resA.status === 'MATCH' && resB.status === 'MATCH') {
            doubleMatchWitness = `${wc.owner}:${wc.ctrlKey}`;
            break;
          }
        }

        const structurallyDisjoint = arePredicatesStructurallyDisjoint(a.norm, b.norm);
        if (doubleMatchWitness !== null || !structurallyDisjoint) {
          const [, locator] = cellLocKey.split('|');
          const reason = doubleMatchWitness
            ? `both evaluate to MATCH on witness ${doubleMatchWitness}`
            : 'predicates lack complementary exclusion leaves on shared source clause';
          conflicts.push(Object.freeze({
            code: 'NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT',
            cell: a.report.cell,
            unitIds: Object.freeze([a.report.unitId, b.report.unitId]),
            detail: `Non-disjoint candidates ${a.report.unitId} vs ${b.report.unitId} on ${a.report.cell} (${locator}): ${reason}`,
          }));
        }
      }
    }
  }

  // Deduplicate and deterministically sort conflicts & errors
  const uniqueConflictsMap = new Map();
  for (const c of conflicts) {
    const k = `${c.code}|${c.cell}|${c.unitIds.join(',')}|${c.detail}`;
    if (!uniqueConflictsMap.has(k)) uniqueConflictsMap.set(k, c);
  }
  const sortedConflicts = [...uniqueConflictsMap.values()].sort((a, b) =>
    cmpStr(a.code, b.code) || cmpStr(a.cell, b.cell) || cmpStr(a.unitIds.join(','), b.unitIds.join(',')));

  const conflictCodesByUnit = new Map();
  for (const c of sortedConflicts) {
    for (const uid of c.unitIds) {
      if (!conflictCodesByUnit.has(uid)) conflictCodesByUnit.set(uid, []);
      conflictCodesByUnit.get(uid).push(`CONFLICT:${c.code}`);
    }
  }

  const finalCandidates = candidateReports
    .map(({ report }) => {
      const unitConflicts = conflictCodesByUnit.get(report.unitId) ?? [];
      const mergedBlockers = [...new Set([...report.blockers, ...unitConflicts])].sort(cmpStr);
      return deepFreeze({
        ...report,
        preflightOk: report.preflightOk && unitConflicts.length === 0,
        blockers: mergedBlockers,
      });
    })
    .sort((a, b) => cmpStr(a.unitId, b.unitId) || cmpStr(a.inputPath, b.inputPath));

  const sortedErrors = [...allErrors].sort((a, b) =>
    cmpStr(a.code, b.code) || cmpStr(String(a.unitId ?? ''), String(b.unitId ?? '')) || cmpStr(a.detail, b.detail));

  const allRequiredSet = new Set(finalCandidates.flatMap((c) => c.effectiveRequiredDecisions));
  const allMissingSet = new Set(finalCandidates.flatMap((c) => c.missingDecisions));

  // Group into KA-03 contract subsets
  const subsetBuckets = new Map();
  for (const c of finalCandidates) {
    const subsetKey = c.effectiveRequiredDecisions.join('+') || 'NONE';
    if (!subsetBuckets.has(subsetKey)) subsetBuckets.set(subsetKey, []);
    subsetBuckets.get(subsetKey).push(c);
  }
  const contractSubsets = [...subsetBuckets.entries()]
    .sort((a, b) => cmpStr(a[0], b[0]))
    .map(([subsetKey, units]) => {
      const reqDecisions = units[0].effectiveRequiredDecisions;
      const reqContracts = [...new Set(reqDecisions.map((d) => d.split('#')[0]))].sort(cmpStr);
      const missingDecisions = reqDecisions.filter((d) => !auth.liveActive.has(d));
      const cells = [...new Set(units.map((u) => u.cell))].sort(cmpStr);
      const sources = [...new Set(units.map((u) => u.sourceProvenanceSummary?.sourceId).filter(Boolean))].sort(cmpStr);
      return deepFreeze({
        subsetKey,
        requiredContracts: reqContracts,
        requiredDecisions: reqDecisions,
        missingDecisions,
        subsetUnlockedUnderLiveAuthority: reqDecisions.length > 0 && missingDecisions.length === 0,
        unitCount: units.length,
        distinctCellCount: cells.length,
        distinctSources: sources,
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        cleanEvaluatableUnitIds: units.filter((u) => !u.hasUnresolvedLeaf && u.extraBlockedOperands.length === 0).map((u) => u.unitId),
        partialUnresolvedUnitIds: units.filter((u) => u.hasUnresolvedLeaf || u.extraBlockedOperands.length > 0).map((u) => u.unitId),
      });
    });

  const validationOk = sortedErrors.length === 0;
  const hasConflicts = sortedConflicts.length > 0;
  const preflightValid = validationOk && !hasConflicts && finalCandidates.length > 0;
  const allAuthorityUnlocked = finalCandidates.length > 0 && finalCandidates.every((c) => c.authorityUnlocked);
  const anyExtraBlockers = finalCandidates.some(
    (c) =>
      c.hasUnresolvedLeaf
      || c.extraBlockedOperands.length > 0
      || c.extraRegistrationBlockers.length > 0
      || (c.nestedRegistrationBlockers?.length ?? 0) > 0,
  );

  let promotionAuthorized = false;
  let promotionStatus = 'BLOCKED_AWAITING_OWNER_ADOPTION';
  if (!allAuthorityUnlocked) {
    promotionAuthorized = false;
    promotionStatus = 'BLOCKED_AWAITING_OWNER_ADOPTION';
  } else if (!preflightValid) {
    promotionAuthorized = false;
    promotionStatus = 'BLOCKED_PREFLIGHT_ERRORS';
  } else if (anyExtraBlockers) {
    promotionAuthorized = false;
    promotionStatus = 'BLOCKED_EXTRA_UNRESOLVED_OPERANDS';
  } else {
    promotionAuthorized = true;
    promotionStatus = 'READY_FOR_ANTI1_EDITORIAL_REVIEW';
  }

  return deepFreeze({
    schema: PREFLIGHT_SCHEMA,
    preflightValid,
    validationOk,
    hasConflicts,
    promotionAuthorized,
    promotionStatus,
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    authority: auth.summary,
    chartCacheStats: chartCache.stats(),
    inputs: inputSummaries,
    summary: {
      inputFileCount: inputSummaries.length,
      candidateCount: finalCandidates.length,
      distinctCellCount: new Set(finalCandidates.map((c) => c.cell)).size,
      distinctSourceCount: new Set(finalCandidates.map((c) => c.sourceProvenanceSummary?.sourceId).filter(Boolean)).size,
      cleanEvaluatableCount: finalCandidates.filter((c) => !c.hasUnresolvedLeaf && c.extraBlockedOperands.length === 0).length,
      partialUnresolvedCount: finalCandidates.filter((c) => c.hasUnresolvedLeaf || c.extraBlockedOperands.length > 0).length,
      contractDecisionsUnlockedCount: finalCandidates.filter((c) => c.contractDecisionsUnlocked).length,
      authorityUnlockedCount: finalCandidates.filter((c) => c.authorityUnlocked).length,
      releaseEligiblePostAuthorityCount: finalCandidates.filter((c) => c.releaseEligiblePostAuthority).length,
      requiredDecisions: [...allRequiredSet].sort(cmpStr),
      missingDecisions: [...allMissingSet].sort(cmpStr),
      validationErrorCount: sortedErrors.length,
      conflictCount: sortedConflicts.length,
    },
    contractSubsets,
    conflicts: sortedConflicts,
    errors: sortedErrors,
    candidates: finalCandidates,
  });
}

/**
 * Build the deterministic, SHA-256 digest-bound Anti-1 review package (`KA-03`).
 * Always keeps `publication: "WITHHELD"` and `registeredInV3Release: false`.
 */
/**
 * Builds the deterministic `b3.anti1-supporting-review-package/1` payload (preserving frozen schema & `packageSha256` parity for SA-01..SA-15).
 * For separated post-authority metrics (`contractDecisionsUnlocked` vs `releaseEligiblePostAuthority`), use `summarizeAnti1ReviewPostAuthorityEligibility(preflight)` or `preflightSupportingBatches`.
 */
export function buildAnti1ReviewPackage(preflightOrOptions = {}) {
  const preflight = preflightOrOptions?.schema === PREFLIGHT_SCHEMA
    ? preflightOrOptions
    : preflightSupportingBatches(preflightOrOptions);

  const payload = {
    schema: ANTI1_REVIEW_PACKAGE_SCHEMA,
    workflow: 'KA-03_ANTI2_TO_ANTI1_FAST_LANE',
    sourceAnti: 'Anti 2',
    targetAnti: 'Anti 1',
    designatedIntegrationWriter: 'Anti 1',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_ANTI1',
    preflightValid: preflight.preflightValid,
    promotionAuthorized: preflight.promotionAuthorized,
    promotionStatus: preflight.promotionStatus,
    authoritySummary: {
      mode: preflight.authority.mode,
      adopted: preflight.authority.adopted,
      simulated: false,
      trustedBaseRevision: preflight.authority.trustedBaseRevision,
      trustedBaseRevisionV2: preflight.authority.trustedBaseRevisionV2,
      activeSupportingDecisions: preflight.authority.activeSupportingDecisions,
      requiredSupportingDecisions: preflight.summary.requiredDecisions,
      missingSupportingDecisions: preflight.summary.missingDecisions,
    },
    counts: {
      inputFiles: preflight.summary.inputFileCount,
      candidates: preflight.summary.candidateCount,
      distinctCells: preflight.summary.distinctCellCount,
      distinctSources: preflight.summary.distinctSourceCount,
      cleanEvaluatableCandidates: preflight.summary.cleanEvaluatableCount,
      partialUnresolvedCandidates: preflight.summary.partialUnresolvedCount,
      authorityUnlockedCandidates: preflight.summary.authorityUnlockedCount,
      validationErrors: preflight.summary.validationErrorCount,
      conflicts: preflight.summary.conflictCount,
    },
    inputs: preflight.inputs,
    contractSubsets: preflight.contractSubsets,
    conflicts: preflight.conflicts,
    errors: preflight.errors,
    candidates: preflight.candidates.map((c) => ({
      unitId: c.unitId,
      candidateToken: c.candidateToken,
      starId: c.starId,
      palace: c.palace,
      cell: c.cell,
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      sourceAuthentication: c.sourceAuthentication,
      rights: c.rights,
      sourceProvenance: c.sourceProvenanceSummary,
      supersedes: c.supersedes,
      siblingUnits: c.siblingUnits,
      requiredDecisions: c.requiredDecisions,
      effectiveRequiredDecisions: c.effectiveRequiredDecisions,
      missingDecisions: c.missingDecisions,
      authorityUnlocked: c.authorityUnlocked,
      hasUnresolvedLeaf: c.hasUnresolvedLeaf,
      extraBlockedOperands: c.extraBlockedOperands,
      extraRegistrationBlockers: c.extraRegistrationBlockers,
      liveAuthorityStatus: c.liveAuthorityEvaluation.status,
      offlineWitnessConsistency: c.offlineWitnessConsistency,
      editorialDigestSha256: c.editorialDigestSha256,
      p2UnitDigestSha256: c.p2UnitDigestSha256,
      candidateDigestSha256: c.candidateDigestSha256,
      preflightOk: c.preflightOk,
      blockers: c.blockers,
    })),
  };

  const packageSha256 = sha256Lf(canonicalJson(payload));
  return deepFreeze({
    ...payload,
    packageSha256,
  });
}

/** Non-breaking companion breakdown exposing `contractDecisionsUnlocked` vs `releaseEligiblePostAuthority` without mutating `buildAnti1ReviewPackage`'s pinned `packageSha256`. */
export function summarizeAnti1ReviewPostAuthorityEligibility(preflightOrOptions = {}) {
  const preflight =
    preflightOrOptions && typeof preflightOrOptions === 'object' && preflightOrOptions.schema === PREFLIGHT_SCHEMA
      ? preflightOrOptions
      : preflightSupportingBatches(preflightOrOptions);
  return deepFreeze({
    contractDecisionsUnlockedCount: preflight.summary.contractDecisionsUnlockedCount,
    authorityUnlockedCount: preflight.summary.authorityUnlockedCount,
    releaseEligiblePostAuthorityCount: preflight.summary.releaseEligiblePostAuthorityCount,
    candidates: preflight.candidates.map((c) => ({
      unitId: c.unitId,
      authorityUnlocked: c.authorityUnlocked,
      contractDecisionsUnlocked: c.contractDecisionsUnlocked,
      releaseEligiblePostAuthority: c.releaseEligiblePostAuthority,
      hasUnresolvedLeaf: c.hasUnresolvedLeaf,
      extraBlockedOperands: c.extraBlockedOperands,
      extraRegistrationBlockers: c.extraRegistrationBlockers,
      nestedRegistrationBlockers: c.nestedRegistrationBlockers ?? [],
    })),
  });
}

function evidenceGate(pass, code, nextAction) {
  return pass ? { status: 'PASS' } : { status: 'BLOCKED', code, nextAction };
}

/** Explain which candidate gates were substantiated without granting release authority. */
export function explainCandidateReleaseQa(preflight, artifactProblems) {
  return preflight.candidates.map((row) => {
    const sourceErrors = row.validationErrors.some((error) => /^(SOURCE_|CLAUSE_|RIGHTS_|CLASS_D_|OD_SRC_)/.test(error.code));
    const witnessErrors = row.validationErrors.some((error) => /WITNESS|LIVE_AUTHORITY_DID_NOT_FAIL_CLOSED/.test(error.code));
    const editorialErrors = row.validationErrors.some((error) => /^EDITORIAL_/.test(error.code));
    const identityConflict = row.blockers.some((code) => code.startsWith('CONFLICT:')
      || /INVALID_UNIT_ID|P2_UNIT_IDENTITY_MISMATCH|INVALID_FUNCTIONAL_PALACE/.test(code));
    const nestedBlockers = Array.isArray(row.nestedRegistrationBlockers) ? row.nestedRegistrationBlockers : [];
    const qaBlockers = [...new Set([
      ...row.blockers,
      ...nestedBlockers.map((b) => `EXTRA_REGISTRATION_BLOCKER:${b}`),
    ])].sort(cmpStr);
    const checks = {
      sourceIntegrity: evidenceGate(row.sourceProvenanceSummary && !sourceErrors, 'SOURCE_INTEGRITY_UNVERIFIED', 'Reproduce the pinned source locator and exact bytes.'),
      sourceAuthenticationAndRights: evidenceGate(false, 'SOURCE_AND_RIGHTS_NOT_AUTHORIZED_BY_PREFLIGHT', 'Resolve source authentication and rights through the approved release process.'),
      domainAuthority: evidenceGate(preflight.authority.authorityAvailable && row.contractDecisionsUnlocked, 'REQUIRED_DOMAIN_AUTHORITY_MISSING', 'Verify active authority for each required decision.'),
      semanticApplicability: evidenceGate(row.preflightOk && row.releaseEligiblePostAuthority && nestedBlockers.length === 0, 'SEMANTIC_APPLICABILITY_UNRESOLVED', 'Resolve the listed predicate and registration blockers.'),
      candidateAndRegistryIdentity: evidenceGate(!identityConflict && Array.isArray(artifactProblems) && artifactProblems.length === 0, 'REGISTRY_IDENTITY_UNVERIFIED', 'Resolve candidate conflicts and verify the canonical V3 artifact.'),
      canonicalWitnesses: evidenceGate(!witnessErrors && row.offlineWitnessConsistency.consistent, 'WITNESS_VALIDITY_UNVERIFIED', 'Run the canonical chart controls and resolve failed expectations.'),
      editorialReview: evidenceGate(false, editorialErrors ? 'EDITORIAL_INTEGRITY_INVALID' : 'INDEPENDENT_EDITORIAL_APPROVAL_UNVERIFIED', 'Resolve editorial errors and obtain an authorized review of the exact final record.'),
      publicationEligibility: evidenceGate(false, 'CANDIDATE_PUBLICATION_WITHHELD', 'Run the canonical V3 policy before any authorized registration or publication.'),
      runtimeAuthorization: { status: 'NOT_RUN', code: 'RUNTIME_AUTHORIZATION_NOT_VERIFIED', nextAction: 'Check the canonical runtime only after authorized publication.' },
      actualServing: { status: 'NOT_RUN', code: 'PUBLIC_CHART_ROUTE_NOT_EXERCISED', nextAction: 'Run a real chart witness through the public route after authorized publication.' },
    };
    // Offline witnesses are structural checks. They do not prove that all
    // canonical controls were checked under live authority and the API contract.
    if (checks.canonicalWitnesses.status === 'PASS') {
      checks.canonicalWitnesses = { status: 'PARTIAL', code: 'STRUCTURAL_WITNESSES_ONLY', nextAction: 'Verify canonical controls under the live authority and public input contract.' };
    }
    return { unitId: row.unitId, cell: row.cell, eligible: false, blockers: qaBlockers, checks };
  });
}

function canonicalArtifactProblems(repoRoot) {
  try {
    const now = Date.now();
    const inputs = readV3Inputs(V3_LIBRARY, repoRoot);
    const { artifact } = deriveV3Release(inputs, { now });
    return v3CheckProblems(inputs, artifact, readV3Text(repoRoot, V3_PATHS.artifact), { root: repoRoot, now });
  } catch {
    return ['V3_ARTIFACT_VERIFICATION_FAILED'];
  }
}

export function parsePreflightCliArgs(argv = []) {
  const inputs = [];
  let json = false;
  let requireActiveAuthority = false;
  let releaseQa = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') {
      json = true;
    } else if (arg === '--require-active-authority') {
      requireActiveAuthority = true;
    } else if (arg === '--release-qa') {
      releaseQa = true;
    } else if (arg === '--input') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error('CLI_USAGE_ERROR: --input requires a path argument');
      }
      inputs.push(next);
      i += 1;
    } else if (arg.startsWith('--input=')) {
      const val = arg.slice('--input='.length);
      if (!val) throw new Error('CLI_USAGE_ERROR: --input= requires a non-empty path');
      inputs.push(val);
    } else if (/^--(?:mock|simulate|allow|force|override|release)/i.test(arg)) {
      throw new Error(`FORGED_OR_INVALID_AUTHORITY_REJECTED: forbidden CLI flag "${arg}"`);
    } else {
      throw new Error(
        `CLI_USAGE_ERROR: unknown argument "${arg}". Usage: node scripts/release/preflight-supporting-batches.mjs [--input <path>...] [--json] [--require-active-authority] [--release-qa]`,
      );
    }
  }

  return Object.freeze({
    inputs: inputs.length > 0 ? Object.freeze(inputs) : DEFAULT_FAST_LANE_INPUTS,
    json,
    requireActiveAuthority,
    ...(releaseQa ? { releaseQa } : {}),
  });
}

export function runPreflightCli(argv = process.argv.slice(2), { repoRoot = DEFAULT_REPO_ROOT, stdout = process.stdout, stderr = process.stderr } = {}) {
  let parsed;
  try {
    parsed = parsePreflightCliArgs(argv);
  } catch (err) {
    stderr.write(`${err.message}\n`);
    return 1;
  }

  if (parsed.releaseQa) {
    const git = (...args) => execFileSync('git', ['-C', repoRoot, ...args], { encoding: 'utf8' }).trim();
    const report = { schema: 'b3.supporting-candidate-release-qa/1', eligibleCount: 0 };
    try {
      report.headSha = git('rev-parse', 'HEAD');
      report.workingTreeDirty = git('status', '--porcelain', '--untracked-files=all') !== '';
      report.artifactProblems = canonicalArtifactProblems(repoRoot);
      const preflight = preflightSupportingBatches({ repoRoot, inputs: [...parsed.inputs], reloadAuthority: true });
      report.errors = preflight.errors;
      report.conflicts = preflight.conflicts;
      report.candidates = explainCandidateReleaseQa(preflight, report.artifactProblems);
      report.candidateCount = preflight.summary.candidateCount;
      report.distinctCellCount = preflight.summary.distinctCellCount;
      report.activeSupportingDecisions = preflight.authority.activeSupportingDecisions;
      stdout.write(`${JSON.stringify(report, null, 2)}\n`);
      return report.artifactProblems.length || !preflight.preflightValid ? 1 : 2;
    } catch {
      report.errors = [{ code: 'RELEASE_QA_INPUTS_UNAVAILABLE', unitId: null, nextAction: 'Check the Git revision, canonical artifact, authority and candidate inputs.' }];
      stdout.write(`${JSON.stringify(report, null, 2)}\n`);
      return 1;
    }
  }

  const preflight = preflightSupportingBatches({ repoRoot, inputs: [...parsed.inputs] });
  const reviewPackage = buildAnti1ReviewPackage(preflight);

  if (parsed.json) {
    stdout.write(`${JSON.stringify({ preflight, reviewPackage }, null, 2)}\n`);
  } else {
    stdout.write([
      `schema: ${preflight.schema}`,
      `inputs: ${preflight.inputs.map((i) => `${i.path} (${i.candidateCount})`).join(', ')}`,
      `candidates: ${preflight.summary.candidateCount} (${preflight.summary.distinctCellCount} cells, ${preflight.summary.distinctSourceCount} sources)`,
      `preflightValid: ${preflight.preflightValid} (errors=${preflight.errors.length}, conflicts=${preflight.conflicts.length})`,
      `authorityMode: ${preflight.authority.mode} (activeSupporting=${preflight.authority.activeSupportingDecisions.length})`,
      `promotionAuthorized: ${preflight.promotionAuthorized} (${preflight.promotionStatus})`,
      `publication: ${reviewPackage.publication} (registeredInV3Release=${reviewPackage.registeredInV3Release})`,
      `packageSha256: ${reviewPackage.packageSha256}`,
    ].join('\n') + '\n');
  }

  if (!preflight.preflightValid) return 1;
  if (parsed.requireActiveAuthority && !preflight.promotionAuthorized) return 2;
  return 0;
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync.native(fileURLToPath(import.meta.url)) === fs.realpathSync.native(process.argv[1]);
  } catch {
    return false;
  }
}

if (isMainModule()) {
  process.exitCode = runPreflightCli(process.argv.slice(2));
}
