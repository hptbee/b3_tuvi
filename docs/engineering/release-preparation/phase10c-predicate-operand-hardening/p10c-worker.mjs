// Worker thread for Phase 10C (P10C-01..P10C-05) post-Scope-008 exhaustive analysis,
// 3-way replay (Pre-Phase 9C -> Phase 9H -> Post-Scope-008) on quan_loc/phuc_duc/phu_the,
// unresolved-peer pair decomposition, and full 168-cell transition matrix.
// Read-only against the 10,000-chart dev corpus (NEVER touches the sealed Phase 10 holdout).
import { parentPort, workerData } from 'node:worker_threads';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getStarById } from '../../../../backend/src/engine/starCatalog.js';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';
import { readV3Inputs, readV3Text, V3_PATHS, deriveV3Release } from '../../../../backend/scripts/buildV3Release.mjs';
import {
  V3_RECORD_IDS,
  P3_FORMATION_UNIT_IDS,
  P3_FORMATION_PEER_STARS,
  unitIdOf,
  requiredPairPeerOf,
  tokenOf
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { createPublishedP2Executor } from '../../../../backend/src/knowledge/v3Release/v3Execution.js';
import {
  loadPublishedDomainAuthority,
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {
  inspectAuthority,
  activeDecisions,
  COMBINED_AUTHORITY_MODE
} from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..', '..', '..');

const PREV_V2_BASE = 'cef7ab004cc4688c225f8e1d76e8c8da6d89ff17';
const REPLAY_PALACES = new Set(['quan_loc', 'phuc_duc', 'phu_the']);
const P10C01_TARGET_CELLS = new Set(['thien_luong|tai_bach', 'thai_duong|tai_bach', 'tham_lang|tai_bach']);

// Exact 32 major-star units added in Phase 9C-K1 (#1177) and Phase 9C-K2 (#1178) across quan_loc (14), phuc_duc (5), phu_the (13).
const PHASE9C_REPLAY_ADDED_UNITS = new Set([
  // quan_loc (+14, Phase 9C-K1)
  'P2:liem_trinh:quan_loc:3', 'P2:liem_trinh:quan_loc:4', 'P2:liem_trinh:quan_loc:5',
  'P2:pha_quan:quan_loc:6', 'P2:tham_lang:quan_loc:2', 'P2:that_sat:quan_loc:3',
  'P2:thien_co:quan_loc:3', 'P2:thien_co:quan_loc:4', 'P2:thien_phu:quan_loc:2',
  'P2:thien_phu:quan_loc:3', 'P2:thien_phu:quan_loc:4', 'P2:thien_tuong:quan_loc:8',
  'P2:thien_tuong:quan_loc:9', 'P2:vu_khuc:quan_loc:2',
  // phuc_duc (+5, Phase 9C-K2)
  'P2:cu_mon:phuc_duc:2', 'P2:thien_co:phuc_duc:2', 'P2:thien_dong:phuc_duc:3',
  'P2:thien_tuong:phuc_duc:2', 'P2:tu_vi:phuc_duc:2',
  // phu_the (+13, Phase 9C-K2)
  'P2:cu_mon:phu_the:2', 'P2:cu_mon:phu_the:3', 'P2:pha_quan:phu_the:4',
  'P2:pha_quan:phu_the:5', 'P2:thai_duong:phu_the:2', 'P2:tham_lang:phu_the:3',
  'P2:that_sat:phu_the:3', 'P2:thien_dong:phu_the:2', 'P2:thien_dong:phu_the:3',
  'P2:thien_luong:phu_the:3', 'P2:thien_tuong:phu_the:2', 'P2:thien_tuong:phu_the:3',
  'P2:vu_khuc:phu_the:2'
]);

const MAJOR_STAR_ORDER = [
  'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
  'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'
];
const MAJOR_STAR_INDEX = new Map(MAJOR_STAR_ORDER.map((id, idx) => [id, idx]));

const OWNER_MODES = new Set(['OWNER_ADOPTION', COMBINED_AUTHORITY_MODE]);
const DERIVED_DECISION_KEYS = new Set([
  'MDC-LEVELC/1#OD-SUP-DERIVED-01',
  'MDC-LEVELC/2#OD-SUP-FALLBACK-01',
  'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01'
]);
const LEVELC2_DECISION_KEYS = [
  'MDC-LEVELC/2#OD-SUP-FALLBACK-01',
  'MDC-LEVELC/2#OD-SUP-FALLBACK-PEER-01',
  'MDC-LEVELC/2#OD-SUP-FALLBACK-CLEANROOM-01',
  'MDC-LEVELC/2#OD-SUP-FALLBACK-NEGCTRL-01'
];
const P3_FORMATION_UNIT_SET = new Set(P3_FORMATION_UNIT_IDS);

const sortedEqual = (a, b) =>
  Array.isArray(a)
  && Array.isArray(b)
  && a.length === b.length
  && [...a].sort().every((x, i) => x === [...b].sort()[i]);

const isDerivedRecord = (r) => Boolean(r.servedUnder?.decisions?.some((d) => DERIVED_DECISION_KEYS.has(d)));
const isLevelC2Record = (r) => Boolean(r.servedUnder?.decisions?.some((d) => LEVELC2_DECISION_KEYS.includes(d)));
const isFormationRecord = (r) => P3_FORMATION_UNIT_SET.has(r.unitId);
const validFormationAttachment = (actual, palaceId) => {
  const a = actual?.formationAttachment;
  const p = a?.peerPolicy;
  return Boolean(
    a
    && a.matchedAnchor === palaceId
    && p
    && p.precedence === 'NONE'
    && p.netting === false
    && p.suppression === false
    && p.polarityRead === false
  );
};

function buildSelectionRuntime(capability, inputs, artifact, evaluation, packet, { excludeUnitIds = null, warmPalaceFilter = null } = {}) {
  const capReport = capability ? inspectAuthority(capability) : null;
  const activeSet = capability ? activeDecisions(capability) : new Set();
  const levelC2Active = Boolean(
    capReport
    && OWNER_MODES.has(capReport.mode)
    && capReport.adopted === true
    && capReport.simulated === false
    && LEVELC2_DECISION_KEYS.every((k) => activeSet.has(k))
  );
  const evalById = new Map(evaluation.records.map((r) => [r.starId, r]));
  const candById = new Map(artifact.candidates.map((r) => [r.candidateId, r]));
  const packetById = new Map((packet.records ?? []).map((r) => [r.starId, r]));

  const rawAuthorized = [];
  for (const id of V3_RECORD_IDS) {
    const res = evalById.get(id);
    const item = candById.get(id);
    if (!(res?.eligible && item?.publication === 'released')) continue;
    const record = packetById.get(id);
    if (!record || record.contentDigest !== item.contentDigest) continue;
    const servedUnder = record.editorialDefinition?.servedUnder ?? null;
    if (servedUnder && !(capability && servedUnder.decisions.every((d) => activeSet.has(d)))) continue;
    const unitId = unitIdOf(item.candidateId);
    if (excludeUnitIds && excludeUnitIds.has(unitId)) continue;
    rawAuthorized.push({
      ...item,
      unitId,
      servedUnder,
      majorCohostStarIds: (item.publicContent?.cohostStarIds ?? []).filter(
        (sid) => getStarById(sid)?.category === 'chinh_tinh'
      )
    });
  }

  const authIds = new Set(rawAuthorized.map((r) => r.candidateId));
  const authorized = rawAuthorized.filter((r) => {
    const peer = requiredPairPeerOf(r.unitId);
    return peer === null || authIds.has(tokenOf(peer));
  });

  const bySelection = new Map();
  for (const r of authorized) {
    const isForm = isFormationRecord(r);
    const stars = isForm ? (P3_FORMATION_PEER_STARS[r.unitId] ?? [r.publicContent.starId]) : [r.publicContent.starId];
    for (const starId of new Set(stars)) {
      const key = `${starId}|${r.publicContent.palace}`;
      let bucket = bySelection.get(key);
      if (!bucket) {
        bucket = [];
        bySelection.set(key, bucket);
      }
      bucket.push(r);
    }
  }

  const exec = createPublishedP2Executor(REPO_ROOT, { capability });
  const warmIds = new Set();
  for (const [key, bucket] of bySelection.entries()) {
    const [starId, palaceId] = key.split('|');
    if (!MAJOR_STAR_INDEX.has(starId)) continue;
    if (warmPalaceFilter && !warmPalaceFilter.has(palaceId)) continue;
    for (const r of bucket) warmIds.add(r.unitId);
  }
  exec.warmUnits?.([...warmIds]);

  return { capability, capReport, activeSet, levelC2Active, bySelection, exec };
}

function evalPlacement(rt, chart, cast, prepared, starId, palaceId, { filterRecords = null } = {}) {
  const cellKey = `${starId}|${palaceId}`;
  let rawMatches = rt.bySelection.get(cellKey);
  if (rawMatches && filterRecords) {
    rawMatches = rawMatches.filter(filterRecords);
  }
  if (!rawMatches?.length) {
    return { code: 5, servedEntries: [], undeterminedRecords: [], explicitEvaluations: [], hasExcludedExplicit: false };
  }

  const { capReport, activeSet, levelC2Active, exec } = rt;
  const servedUnderDecision = (actual, unitId, declared) => {
    const meta = actual?.domainContracts;
    return Boolean(
      capReport
      && OWNER_MODES.has(capReport.mode)
      && capReport.adopted === true
      && capReport.simulated === false
      && declared.decisions.every((d) => activeSet.has(d))
      && actual
      && actual.unitId === unitId
      && actual.result === 'APPLIES_UNDER_CONVENTION'
      && meta
      && meta.authorityMode === capReport.mode
      && meta.adopted === true
      && meta.simulated === false
      && meta.lifted === true
      && Array.isArray(meta.flags) && !meta.flags.length
      && Array.isArray(meta.reasons) && !meta.reasons.length
      && sortedEqual(meta.decisions, declared.decisions)
      && Array.isArray(actual.conventions) && !actual.conventions.length
    );
  };
  const isConventionFreeNeg = (actual, unitId, released) => {
    if (!(actual && actual.unitId === unitId && Array.isArray(actual.conventions) && !actual.conventions.length
      && (actual.result === 'DOES_NOT_APPLY' || actual.result === 'EXCLUDED'))) {
      return false;
    }
    if (released?.servedUnder && actual.domainContracts) {
      if (!capReport || actual.domainContracts.authorityMode !== capReport.mode || actual.domainContracts.adopted !== true || actual.domainContracts.simulated !== false) {
        return false;
      }
    }
    return true;
  };
  const isCleanFallbackNeg = (actual) => Boolean(!(actual?.domainContracts?.flags?.length) && !(actual?.domainContracts?.reasons?.length));

  const explicitIndexed = [];
  const derivedIndexed = [];
  const formationIndexed = [];
  for (let idx = 0; idx < rawMatches.length; idx += 1) {
    const r = rawMatches[idx];
    if (isFormationRecord(r)) formationIndexed.push({ r, idx });
    else if (isDerivedRecord(r)) derivedIndexed.push({ r, idx });
    else explicitIndexed.push({ r, idx });
  }

  const servedEntries = [];
  const undeterminedRecords = [];
  const explicitEvaluations = [];

  const evalOne = (released) => {
    try {
      return exec(chart, released.unitId, 'COMPUTED', {
        ...(released.servedUnder ? { underDecision: true } : {}),
        calculationIdentity: cast.calculationIdentity,
        preparedChart: prepared
      });
    } catch {
      return null;
    }
  };

  const runFormation = (released, idx) => {
    const actual = evalOne(released);
    if (servedUnderDecision(actual, released.unitId, released.servedUnder) && validFormationAttachment(actual, palaceId)) {
      servedEntries.push({ idx, regime: 'formation_peer', unitId: released.unitId });
    } else if (!isConventionFreeNeg(actual, released.unitId, released)) {
      undeterminedRecords.push({ record: released, actual });
    }
  };

  const runStandard = (released, idx, derivedRegime, trackExplicit) => {
    const actual = evalOne(released);
    if (trackExplicit) explicitEvaluations.push({ record: released, actual });
    if (isLevelC2Record(released) && !levelC2Active) {
      if (isConventionFreeNeg(actual, released.unitId, released)) {
        return { conventionFree: true, result: actual.result, fallbackEligible: false };
      }
      undeterminedRecords.push({ record: released, actual });
      return { conventionFree: false, result: 'UNDETERMINED', fallbackEligible: false };
    }
    if (released.servedUnder) {
      if (servedUnderDecision(actual, released.unitId, released.servedUnder)) {
        servedEntries.push({
          idx,
          regime: isDerivedRecord(released) ? derivedRegime : 'explicit_rule',
          unitId: released.unitId
        });
        return { conventionFree: true, result: 'APPLIES', fallbackEligible: false };
      }
      if (isConventionFreeNeg(actual, released.unitId, released)) {
        return {
          conventionFree: true,
          result: actual.result,
          fallbackEligible: actual.result === 'DOES_NOT_APPLY' && isCleanFallbackNeg(actual)
        };
      }
      undeterminedRecords.push({ record: released, actual });
      return { conventionFree: false, result: 'UNDETERMINED', fallbackEligible: false };
    }
    const convFree = Boolean(actual && actual.unitId === released.unitId && Array.isArray(actual.conventions) && !actual.conventions.length);
    if (convFree && actual.result === 'APPLIES') {
      servedEntries.push({ idx, regime: 'explicit_rule', unitId: released.unitId });
      return { conventionFree: true, result: 'APPLIES', fallbackEligible: false };
    }
    if (convFree && (actual.result === 'DOES_NOT_APPLY' || actual.result === 'EXCLUDED')) {
      return {
        conventionFree: true,
        result: actual.result,
        fallbackEligible: actual.result === 'DOES_NOT_APPLY' && isCleanFallbackNeg(actual)
      };
    }
    undeterminedRecords.push({ record: released, actual });
    return { conventionFree: false, result: 'UNDETERMINED', fallbackEligible: false };
  };

  if (explicitIndexed.length === 0) {
    for (let idx = 0; idx < rawMatches.length; idx += 1) {
      const released = rawMatches[idx];
      if (released.servedUnder && isFormationRecord(released)) runFormation(released, idx);
      else runStandard(released, idx, 'derived_rule', false);
    }
  } else {
    const explicitResults = [];
    for (const { r, idx } of explicitIndexed) {
      explicitResults.push(runStandard(r, idx, 'derived_rule', true));
    }
    const canTriggerFallback = levelC2Active
      && derivedIndexed.length > 0
      && explicitResults.length === explicitIndexed.length
      && explicitResults.every((res) => res.conventionFree && res.result === 'DOES_NOT_APPLY' && res.fallbackEligible);
    if (canTriggerFallback) {
      for (const { r, idx } of derivedIndexed) runStandard(r, idx, 'derived_fallback', false);
    }
    for (const { r, idx } of formationIndexed) {
      if (r.servedUnder) runFormation(r, idx);
      else runStandard(r, idx, 'derived_rule', false);
    }
  }

  let code;
  if (servedEntries.length > 0) {
    if (undeterminedRecords.length > 0) code = 4;
    else {
      const regimes = servedEntries.map((x) => x.regime);
      if (regimes.includes('explicit_rule')) code = 0;
      else if (regimes.includes('derived_rule')) code = 1;
      else if (regimes.includes('derived_fallback')) code = 2;
      else code = 3;
    }
  } else {
    code = undeterminedRecords.length > 0 ? 6 : 5;
  }
  const hasExcludedExplicit = explicitEvaluations.some((e) => e.actual?.result === 'EXCLUDED');
  return { code, servedEntries, undeterminedRecords, explicitEvaluations, hasExcludedExplicit };
}

const CAUSE_PRIORITY = Object.freeze({
  IMPLEMENTATION_DEFECT: 1,
  CALENDAR_HOLD: 2,
  RESPONSE_LIMIT: 3,
  MISSING_FACT: 4,
  UNSUPPORTED_PROFILE: 5,
  DISPUTED_RULE: 6,
  LEFT_UNRESOLVED_OPERAND: 7,
  UNLIFTED_CONVENTION: 8,
  UNEXPLAINED: 9
});
const DISPUTED_REASON_SET = new Set([
  'BR-CONTEST', 'BR_CONTEST', 'CROSS_LINE_GRADE_CONTEST', 'DN_GRADE_DISAGREE',
  'TU_HOA_PROFILE_DEPENDENT', 'RULE_E_CONTESTED', 'CONTESTED'
]);
const MISSING_FACT_REASON_SET = new Set(['HOST_STARS_INVENTORY_INCOMPLETE', 'INPUT_MISSING', 'NO_REFERENT', 'MISSING_CALCULATION_DEPENDENCY']);
const UNSUPPORTED_PROFILE_REASON_SET = new Set(['PROFILE_NOT_BOUND', 'TU_HOA_DECADAL_OUT_OF_SCOPE', 'TU_HOA_CASTING_PROFILE_MISMATCH', 'PROFILE_PIN_MISMATCH']);
const DEFECT_REASON_SET = new Set(['FORCE_PATH_MISSING', 'P2_DECISION_NOT_USED', 'CONTRACT_AUTHORITY_INVALID', 'INVALID_LEAF', 'UNKNOWN_OPERATOR', 'MALFORMED_NODE', 'EVALUATION_FAILED']);
const isDisputedToken = (tok) => Boolean(tok && (DISPUTED_REASON_SET.has(tok) || tok.startsWith('SEAT_LABEL:CONTESTED:') || tok.includes('CONTEST')));
const isConventionToken = (tok) => Boolean(tok && (
  tok === 'CONVENTION_OPEN' || tok === 'CONVENTION_ALTERNATIVE_UNCOMPUTABLE' || tok === 'REVIEW_WITHHELD_NOT_LIFTABLE'
  || tok.startsWith('CONVENTION_NOT_ADOPTED:') || tok.startsWith('DOMAIN_CONTRACT_GROUP_NOT_COVERED:')
  || tok.startsWith('P2_DECISION_PENDING:') || tok.startsWith('WAVE1_AUTHORITY_PENDING:')
  || tok.startsWith('WAVE2_AUTHORITY_PENDING:') || tok.startsWith('SCOPE_1') || tok.startsWith('SCOPE-1')
));

function extractUnresolvedDetail(actual, record = null, palace = null) {
  const details = [];
  const detNodes = Array.isArray(actual?.determiningNodes) ? actual.determiningNodes : [];
  for (const u of actual?.unresolved ?? []) {
    const cReasons = Array.isArray(u.contract?.reasons) ? u.contract.reasons : [];
    const reason = cReasons.length ? cReasons.join('+') : (u.reasonCode ?? u.blocker ?? u.op ?? 'UNKNOWN');
    if (reason === 'FORMATION_UNDEFINED' && typeof u.path === 'string') {
      const m = /^(\$\.items\[\d+\])\.items\[\d+\]$/.exec(u.path);
      const parentPrefix = m ? m[1] : null;
      if (parentPrefix) {
        const siblings = detNodes.filter(
          (dn) => dn.side === u.side && dn.status === 'MATCH' && dn.path !== u.path && dn.path.startsWith(`${parentPrefix}.`)
        );
        const ops = new Set(siblings.map((s) => s.op));
        if (u.side === 'condition' && ops.has('same_palace')) {
          details.push('UNLISTED_COHOST_GUARD');
        } else if (u.side === 'exclusion' && ops.has('opposite')) {
          details.push('OPPOSITE_MALEFIC_GUARD');
        } else if (
          u.side === 'exclusion'
          && ops.has('star_present')
          && !ops.has('or')
          && palace?.stars?.some((st) => st.starId === 'thien_khong')
        ) {
          details.push('D04_THIEN_KHONG_GUARD');
        } else if (u.side === 'exclusion' && ops.has('star_present')) {
          details.push('CO1_SUPPORTING_ARM_GUARD');
        } else {
          details.push(`FORMATION_UNDEFINED(${u.side}:${u.path})`);
        }
      } else {
        details.push(`FORMATION_UNDEFINED(${u.side}:${u.path})`);
      }
    } else {
      const extra = u.formation ?? u.star ?? u.starId ?? (Array.isArray(u.stars) ? u.stars.join('+') : null);
      details.push(extra ? `${reason}(${extra})` : reason);
    }
  }
  return [...new Set(details)].sort();
}

function classifyUndeterminedUnit(record, actual, palace = null) {
  const unitId = record.unitId;
  if (!actual) return { primaryCause: 'IMPLEMENTATION_DEFECT', subCause: 'EXECUTOR_RETURNED_NULL', conventionIds: [], detailTags: [] };
  const res = actual.result;
  const intr = actual.intrinsicResult ?? res;
  const convs = Array.isArray(actual.conventions) ? actual.conventions : [];
  const dcR = Array.isArray(actual.domainContracts?.reasons) ? actual.domainContracts.reasons : [];
  const dcF = Array.isArray(actual.domainContracts?.flags) ? actual.domainContracts.flags : [];
  const errs = Array.isArray(actual.errors) ? actual.errors.map((e) => e?.code).filter(Boolean) : [];
  const unres = Array.isArray(actual.unresolved) ? actual.unresolved : [];
  const detailTags = extractUnresolvedDetail(actual, record, palace);

  const unresTokens = [];
  for (const u of unres) {
    const cReasons = Array.isArray(u.contract?.reasons) ? u.contract.reasons : [];
    if (cReasons.length) for (const cr of cReasons) unresTokens.push(cr);
    else if (u.reasonCode) unresTokens.push(u.reasonCode);
    else if (u.blocker) unresTokens.push(u.blocker);
    else if (u.op) unresTokens.push(`OP:${u.op}`);
  }
  const allTokens = [...errs, ...dcR, ...unresTokens];

  const calTok = allTokens.find((t) => t.startsWith('CALENDAR_CERTAINTY_'));
  if (calTok) return { primaryCause: 'CALENDAR_HOLD', subCause: calTok, conventionIds: [...convs], detailTags };
  const defTok = allTokens.find((t) => DEFECT_REASON_SET.has(t));
  if (defTok) return { primaryCause: 'IMPLEMENTATION_DEFECT', subCause: defTok, conventionIds: [...convs], detailTags };
  const missTok = allTokens.find((t) => MISSING_FACT_REASON_SET.has(t) || t.startsWith('PALACE_NOT_FOUND:') || t.startsWith('INVALID_PALACE_BRANCH:'));
  if (missTok) return { primaryCause: 'MISSING_FACT', subCause: missTok, conventionIds: [...convs], detailTags };
  const profTok = allTokens.find((t) => UNSUPPORTED_PROFILE_REASON_SET.has(t) || t.startsWith('PROFILE_PIN_'));
  if (profTok) return { primaryCause: 'UNSUPPORTED_PROFILE', subCause: profTok, conventionIds: [...convs], detailTags };

  if (res === 'CONTESTED') return { primaryCause: 'DISPUTED_RULE', subCause: 'RULE_E_CONTESTED', conventionIds: [...convs], detailTags };
  if (res === 'UNRESOLVED' && intr !== 'UNRESOLVED' && intr !== 'CONTESTED' && intr !== 'NOT_EVALUABLE') {
    return { primaryCause: 'DISPUTED_RULE', subCause: 'RULE_E_LIVE_PEER_HOLD', conventionIds: [...convs], detailTags };
  }
  if ((res === 'DOES_NOT_APPLY' || res === 'EXCLUDED' || res === 'APPLIES_UNDER_CONVENTION' || res === 'APPLIES') && convs.length > 0) {
    return { primaryCause: 'UNLIFTED_CONVENTION', subCause: `CONVENTION:${convs.join('+')}`, conventionIds: [...convs], detailTags };
  }
  const dispTok = allTokens.find(isDisputedToken);
  if (res === 'UNRESOLVED' && dispTok) return { primaryCause: 'DISPUTED_RULE', subCause: dispTok, conventionIds: [...convs], detailTags };
  const convTok = allTokens.find(isConventionToken);
  if (convTok) {
    const sc = convTok === 'CONVENTION_OPEN' && convs.length > 0 ? `CONVENTION_OPEN:${convs.join('+')}` : convTok;
    return { primaryCause: 'UNLIFTED_CONVENTION', subCause: sc, conventionIds: [...convs], detailTags };
  }
  if (res === 'APPLIES_UNDER_CONVENTION' && convs.length === 0) {
    if (dcF.length) return { primaryCause: 'UNLIFTED_CONVENTION', subCause: `DC_FLAG:${dcF.join('+')}`, conventionIds: [], detailTags };
    if (dcR.length) return { primaryCause: isDisputedToken(dcR[0]) ? 'DISPUTED_RULE' : 'LEFT_UNRESOLVED_OPERAND', subCause: dcR[0], conventionIds: [], detailTags };
    return { primaryCause: 'UNLIFTED_CONVENTION', subCause: 'UNDECLARED_CONVENTION_LIFT', conventionIds: [], detailTags };
  }
  if (res === 'UNRESOLVED') {
    if (unresTokens.length) return { primaryCause: 'LEFT_UNRESOLVED_OPERAND', subCause: [...new Set(unresTokens)].sort()[0], conventionIds: [...convs], detailTags };
    if (dcR.length) return { primaryCause: 'LEFT_UNRESOLVED_OPERAND', subCause: dcR[0], conventionIds: [...convs], detailTags };
    if (isFormationRecord(record)) return { primaryCause: 'LEFT_UNRESOLVED_OPERAND', subCause: `FORMATION_UNRESOLVED:${unitId}`, conventionIds: [...convs], detailTags };
    if (errs.length) return { primaryCause: 'LEFT_UNRESOLVED_OPERAND', subCause: errs[0], conventionIds: [...convs], detailTags };
  }
  return { primaryCause: 'UNEXPLAINED', subCause: `RES:${res}|INTR:${intr}|UNIT:${unitId}`, conventionIds: [...convs], detailTags };
}

function classifyPrimaryPlacement(undeterminedRecords, palace = null) {
  const unitCauses = undeterminedRecords.map(({ record, actual }) => ({
    unitId: record.unitId,
    result: actual?.result ?? null,
    ...classifyUndeterminedUnit(record, actual, palace)
  }));
  unitCauses.sort((a, b) => (CAUSE_PRIORITY[a.primaryCause] - CAUSE_PRIORITY[b.primaryCause]) || a.unitId.localeCompare(b.unitId));
  return { primary: unitCauses[0], unitCauses };
}

function taxonomyBucketOf(primary) {
  const sc = primary.subCause;
  if (sc.includes('DN_BOUNDARY_OPEN')) return 'dn_boundary_open';
  if (sc.includes('DN_GRADE_DISAGREE')) return 'dn_grade_disagree';
  if (sc.includes('OVERLAY_PENDING_QBR01A') || sc.includes('OVERLAY_ONLY')) return 'q_br_01a_idle_seat';
  if (sc.includes('BRIGHTNESS_UNAPPROVED')) return 'supbr_ext_unapproved';
  if (sc.includes('CROSS_LINE_GRADE_CONTEST') || sc === 'BR-CONTEST') return 'br_contest';
  if (sc.includes('TU_HOA_PROFILE_DEPENDENT')) return 'tu_hoa_disputed';
  if (sc === 'FORMATION_UNDEFINED') {
    const tags = new Set(primary.detailTags);
    if (tags.has('D04_THIEN_KHONG_GUARD')) return 'undefined_formation_d04_thien_khong';
    if (tags.has('UNLISTED_COHOST_GUARD')) return 'undefined_formation_unlisted_cohost';
    if (tags.has('OPPOSITE_MALEFIC_GUARD') && tags.has('CO1_SUPPORTING_ARM_GUARD')) return 'undefined_formation_opposite_and_co1';
    if (tags.has('OPPOSITE_MALEFIC_GUARD')) return 'undefined_formation_opposite_malefic_b3_adj';
    if (tags.has('CO1_SUPPORTING_ARM_GUARD')) return 'undefined_formation_co1_supporting_arm';
    return 'undefined_formation_other';
  }
  if (sc.includes('B3-ADJ-v1-016')) return 'b3_adj_v1_016_hold';
  if (sc.includes('CO-1')) return 'co1_opposing_hold';
  if (sc.includes('EX-1')) return 'exclusion_hold_ex1';
  if (sc.includes('SCOPE-1')) return 'solo_status_scope1_hold';
  if (sc.includes('READING_OPEN')) return 'reading_open_unlisted_fact';
  if (sc === 'NOT_LISTED') return 'not_listed_host_or_fact';
  return `other:${sc}`;
}

function incObj(obj, key, delta = 1) {
  obj[key] = (obj[key] ?? 0) + delta;
}

// Initialize runtimes once per worker
const inputs = readV3Inputs();
const { artifact, evaluation } = deriveV3Release(inputs, { now: Date.now() });
const packet = JSON.parse(inputs.packet);

const capPost = loadPublishedDomainAuthority(REPO_ROOT, Date.now(), V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE);
const capPre = loadPublishedDomainAuthority(REPO_ROOT, Date.now(), V3_DOMAIN_AUTHORITY_BASE, PREV_V2_BASE);
if (!capPost || !capPre) {
  throw new Error(`PHASE10C_AUTHORITY_UNAVAILABLE: capPost=${Boolean(capPost)} capPre=${Boolean(capPre)}`);
}

const rtPost = buildSelectionRuntime(capPost, inputs, artifact, evaluation, packet);
const rtPre = buildSelectionRuntime(capPre, inputs, artifact, evaluation, packet, { warmPalaceFilter: REPLAY_PALACES });

const { sliceEntries, p9hSliceBytes } = workerData;
const totalSlots = sliceEntries.length * 14;
const postBytes = new Uint8Array(totalSlots);
const palaceBySlot = new Array(totalSlots);

// Aggregators
const cellMetrics = Object.create(null); // cellKey -> { before/after/transitions }
const cellRemainingCauses = Object.create(null); // `${cellKey}|${primaryCause}|${subCause}` -> count
const cellRemainingUnits = Object.create(null); // `${cellKey}|${unitId}|${primaryCause}|${subCause}` -> count
const cellRemainingConvs = Object.create(null); // `${cellKey}|${convId}` -> count

// P10C-01 aggregators
const p10c01Decomp = Object.create(null); // `${cellKey}|${hostConfig}|${taxBucket}|${primaryCause}|${subCause}|${unitId}|${detail}` -> count
const p10c01TaiBachAll = Object.create(null); // `${cellKey}|${taxBucket}|${subCause}` -> count
const p10c01Witnesses = Object.create(null); // `${cellKey}|${kind}` -> witness

// P10C-02 aggregators (3-way replay on quan_loc, phuc_duc, phu_the)
const p10c02Counts = Object.create(null); // `${palaceId}|${stage}|code_${code}` -> count
const p10c02Transitions = Object.create(null); // `${palaceId}|${pair}|${from}->${to}` -> count
const p10c02ClauseAttribution = Object.create(null); // `${palaceId}|${addedUnitId}|${p9hTrans}|${p9hCause}|${p9hSub}|${postOutcome}` -> count
const p10c02HoldPreservation = Object.create(null); // `${palaceId}|${taxBucket}|${preserved}` -> count

// P10C-04 aggregators (unresolved peers)
const p10c04PeerPairs = Object.create(null); // `${palaceId}|${starId}|served:${served}|undet:${undet}|${primaryCause}|${subCause}` -> count
const p10c04PeerWitnesses = Object.create(null); // `${palaceId}|${starId}|${subCause}` -> witness
const p10c04ResolvedPeers = Object.create(null); // `${palaceId}|${starId}|postCode:${code}|served:${served}` -> count

// P10C-05 tat_ach & huynh_de deep dives
const p10c05PriorityPalaceDecomp = Object.create(null); // `${palaceId}|${starId}|${hostConfig}|${taxBucket}|${subCause}|${unitId}` -> count

function ensureCell(cellKey) {
  if (!cellMetrics[cellKey]) {
    cellMetrics[cellKey] = {
      attempted: 0,
      beforeClean: 0, beforeExplicit: 0, beforeDerived: 0, beforeFormation: 0, beforeUndetPeer: 0, beforeNoApp: 0, beforeNotEval: 0,
      afterClean: 0, afterExplicit: 0, afterDerived: 0, afterFormation: 0, afterUndetPeer: 0, afterNoApp: 0, afterNotEval: 0,
      unknownToClean: 0, unknownToExcluded: 0, unknownToDoesNotApply: 0, undetPeerToClean: 0,
      newlyUnknown: 0, cleanLosses: 0, unknownToUndetPeer: 0
    };
  }
  return cellMetrics[cellKey];
}

for (let i = 0; i < sliceEntries.length; i += 1) {
  const entry = sliceEntries[i];
  const cast = normalizedChartCastOf({ name: '', ...entry.input });
  if (!cast?.chart?.ok) {
    for (let s = 0; s < 14; s += 1) {
      postBytes[i * 14 + s] = 8;
      palaceBySlot[i * 14 + s] = '';
    }
    continue;
  }
  const chart = cast.chart;
  const preparedPost = rtPost.exec.prepare(chart, cast.calculationIdentity);
  const preparedPre = rtPre.exec.prepare(chart, cast.calculationIdentity);

  for (const palace of chart.palaces) {
    const palaceId = palace.functionId;
    const majorsInPalace = palace.stars.filter((st) => st.category === 'chinh_tinh').map((st) => st.starId).sort();
    const hostConfig = majorsInPalace.join('+');

    for (const star of palace.stars) {
      if (star.category !== 'chinh_tinh') continue;
      const sIdx = MAJOR_STAR_INDEX.get(star.starId);
      if (sIdx === undefined) continue;
      const slot = i * 14 + sIdx;
      palaceBySlot[slot] = palaceId;
      const cellKey = `${star.starId}|${palaceId}`;

      const postEval = evalPlacement(rtPost, chart, cast, preparedPost, star.starId, palaceId);
      const postCode = postEval.code;
      const p9hCode = p9hSliceBytes[slot];
      postBytes[slot] = postCode;

      const cm = ensureCell(cellKey);
      cm.attempted += 1;
      // Before (frozen Phase 10A / 9H)
      if (p9hCode <= 3) cm.beforeClean += 1;
      if (p9hCode === 0) cm.beforeExplicit += 1;
      else if (p9hCode === 1 || p9hCode === 2) cm.beforeDerived += 1;
      else if (p9hCode === 3) cm.beforeFormation += 1;
      else if (p9hCode === 4) cm.beforeUndetPeer += 1;
      else if (p9hCode === 5) cm.beforeNoApp += 1;
      else if (p9hCode === 6) cm.beforeNotEval += 1;

      // After (live Post-Scope-008)
      if (postCode <= 3) cm.afterClean += 1;
      if (postCode === 0) cm.afterExplicit += 1;
      else if (postCode === 1 || postCode === 2) cm.afterDerived += 1;
      else if (postCode === 3) cm.afterFormation += 1;
      else if (postCode === 4) cm.afterUndetPeer += 1;
      else if (postCode === 5) cm.afterNoApp += 1;
      else if (postCode === 6) cm.afterNotEval += 1;

      // Exact paired transitions
      if (p9hCode === 6 && postCode <= 3) cm.unknownToClean += 1;
      if (p9hCode === 6 && postCode === 5) {
        if (postEval.hasExcludedExplicit) cm.unknownToExcluded += 1;
        else cm.unknownToDoesNotApply += 1;
      }
      if (p9hCode === 4 && postCode <= 3) {
        cm.undetPeerToClean += 1;
        const servedIds = postEval.servedEntries.map((x) => x.unitId).sort().join('+');
        incObj(p10c04ResolvedPeers, `${palaceId}|${star.starId}|postCode:${postCode}|served:${servedIds}`);
      }
      if (p9hCode !== 6 && postCode === 6) cm.newlyUnknown += 1;
      if (p9hCode <= 3 && postCode > 3) cm.cleanLosses += 1;
      if (p9hCode === 6 && postCode === 4) cm.unknownToUndetPeer += 1;

      // Remaining not_evaluable attribution (post-Scope-008)
      if (postCode === 6) {
        const { primary, unitCauses } = classifyPrimaryPlacement(postEval.undeterminedRecords, palace);
        const taxBucket = taxonomyBucketOf(primary);
        incObj(cellRemainingCauses, `${cellKey}|${primary.primaryCause}|${primary.subCause}`);
        incObj(cellRemainingUnits, `${cellKey}|${primary.unitId}|${primary.primaryCause}|${primary.subCause}`);
        const allConvs = new Set();
        for (const uc of unitCauses) for (const c of uc.conventionIds) allConvs.add(c);
        for (const c of allConvs) incObj(cellRemainingConvs, `${cellKey}|${c}`);

        if (palaceId === 'tai_bach') {
          incObj(p10c01TaiBachAll, `${cellKey}|${taxBucket}|${primary.subCause}`);
        }
        if (P10C01_TARGET_CELLS.has(cellKey)) {
          const detailStr = primary.detailTags.length ? primary.detailTags.slice(0, 2).join(';') : 'none';
          incObj(p10c01Decomp, `${cellKey}|${hostConfig}|${taxBucket}|${primary.primaryCause}|${primary.subCause}|${primary.unitId}|${detailStr}`);
          const wKey = `${cellKey}|UNRESOLVED|${taxBucket}|${primary.subCause}`;
          if (!p10c01Witnesses[wKey]) {
            p10c01Witnesses[wKey] = {
              corpusId: entry.id,
              input: entry.input,
              selection: { starId: star.starId, palaceId },
              expectedAvailability: 'not_evaluable',
              taxonomyBucket: taxBucket,
              primaryCause: primary.primaryCause,
              subCause: primary.subCause,
              driverUnitId: primary.unitId,
              detailTags: primary.detailTags,
              hostConfig,
              branchId: palace.branchId,
              hourBranch: cast.chart.hourBranch ?? null,
              natalStem: chart.lunar.canIndex
            };
          }
        }
        if (palaceId === 'tat_ach' || palaceId === 'huynh_de') {
          incObj(p10c05PriorityPalaceDecomp, `${palaceId}|${star.starId}|${hostConfig}|${taxBucket}|${primary.subCause}|${primary.unitId}`);
        }
      }

      // P10C-01 positive & negative (DOES_NOT_APPLY vs EXCLUDED) witnesses
      if (P10C01_TARGET_CELLS.has(cellKey)) {
        if (postCode <= 3) {
          const servedIds = postEval.servedEntries.map((x) => x.unitId).sort().join('+');
          const wKey = `${cellKey}|POSITIVE|${servedIds}`;
          if (!p10c01Witnesses[wKey]) {
            p10c01Witnesses[wKey] = {
              corpusId: entry.id,
              input: entry.input,
              selection: { starId: star.starId, palaceId },
              expectedAvailability: 'released',
              expectedUndetermined: false,
              servedUnitIds: postEval.servedEntries.map((x) => x.unitId).sort(),
              hostConfig,
              branchId: palace.branchId,
              natalStem: chart.lunar.canIndex
            };
          }
        } else if (postCode === 5) {
          const negKind = postEval.hasExcludedExplicit ? 'NEGATIVE_EXCLUDED' : 'NEGATIVE_DOES_NOT_APPLY';
          const wKey = `${cellKey}|${negKind}`;
          if (!p10c01Witnesses[wKey]) {
            p10c01Witnesses[wKey] = {
              corpusId: entry.id,
              input: entry.input,
              selection: { starId: star.starId, palaceId },
              expectedAvailability: 'no_applicable',
              negativeKind: negKind,
              unitResults: postEval.explicitEvaluations.map((e) => ({ unitId: e.record.unitId, result: e.actual?.result ?? null })),
              hostConfig,
              branchId: palace.branchId,
              natalStem: chart.lunar.canIndex
            };
          }
        }
      }

      // P10C-04 remaining unresolved peers (post-Scope-008)
      if (postCode === 4) {
        const { primary } = classifyPrimaryPlacement(postEval.undeterminedRecords, palace);
        const servedIds = postEval.servedEntries.map((x) => x.unitId).sort().join('+');
        const undetIds = postEval.undeterminedRecords.map((x) => x.record.unitId).sort().join('+');
        incObj(p10c04PeerPairs, `${palaceId}|${star.starId}|served:${servedIds}|undet:${undetIds}|${primary.primaryCause}|${primary.subCause}`);
        const pwKey = `${palaceId}|${star.starId}|${primary.subCause}`;
        if (!p10c04PeerWitnesses[pwKey]) {
          p10c04PeerWitnesses[pwKey] = {
            corpusId: entry.id,
            input: entry.input,
            selection: { starId: star.starId, palaceId },
            expectedAvailability: 'released',
            expectedUndetermined: true,
            servedUnitIds: postEval.servedEntries.map((x) => x.unitId).sort(),
            undeterminedUnitIds: postEval.undeterminedRecords.map((x) => x.record.unitId).sort(),
            primaryCause: primary.primaryCause,
            subCause: primary.subCause,
            hostConfig,
            branchId: palace.branchId
          };
        }
      }

      // P10C-02 3-way replay on quan_loc, phuc_duc, phu_the
      if (REPLAY_PALACES.has(palaceId)) {
        const oldEval = evalPlacement(rtPre, chart, cast, preparedPre, star.starId, palaceId, {
          filterRecords: (r) => !PHASE9C_REPLAY_ADDED_UNITS.has(r.unitId)
        });
        const p9hEval = evalPlacement(rtPre, chart, cast, preparedPre, star.starId, palaceId);
        const oldCode = oldEval.code;
        const p9hLiveCode = p9hEval.code;

        incObj(p10c02Counts, `${palaceId}|old_pre9c|code_${oldCode}`);
        incObj(p10c02Counts, `${palaceId}|p9h_pre_s008|code_${p9hLiveCode}`);
        incObj(p10c02Counts, `${palaceId}|post_s008|code_${postCode}`);
        incObj(p10c02Transitions, `${palaceId}|old_to_p9h|${oldCode}->${p9hLiveCode}`);
        incObj(p10c02Transitions, `${palaceId}|p9h_to_post|${p9hLiveCode}->${postCode}`);
        incObj(p10c02Transitions, `${palaceId}|old_to_post|${oldCode}->${postCode}`);

        // Attribute every Phase 9C transition (especially old -> p9h unknown inflows!) to the exact added Phase 9C clause
        if (oldCode !== p9hLiveCode) {
          const p9hTrans = `${oldCode}->${p9hLiveCode}`;
          const postOutcome = postCode === 5
            ? (postEval.hasExcludedExplicit ? 'post_no_app_excluded' : 'post_no_app_does_not_apply')
            : postCode <= 3
              ? 'post_clean'
              : postCode === 4
                ? 'post_undet_peer'
                : 'post_not_evaluable';
          if (p9hLiveCode === 6 || p9hLiveCode === 4) {
            const addedUndet = p9hEval.undeterminedRecords.filter((u) => PHASE9C_REPLAY_ADDED_UNITS.has(u.record.unitId));
            const targetUndet = addedUndet.length ? addedUndet : p9hEval.undeterminedRecords;
            const { primary } = classifyPrimaryPlacement(targetUndet, palace);
            incObj(p10c02ClauseAttribution, `${palaceId}|${primary.unitId}|${p9hTrans}|${primary.primaryCause}|${primary.subCause}|${postOutcome}`);
          } else if (p9hLiveCode <= 3) {
            const addedServed = p9hEval.servedEntries.filter((s) => PHASE9C_REPLAY_ADDED_UNITS.has(s.unitId));
            const driver = (addedServed[0] ?? p9hEval.servedEntries[0])?.unitId ?? 'NONE';
            incObj(p10c02ClauseAttribution, `${palaceId}|${driver}|${p9hTrans}|CLEAN_ADDITION|SERVED|${postOutcome}`);
          }
        }

        // Verify legitimate hold preservation on p9h not_evaluable slots
        if (p9hLiveCode === 6) {
          const { primary } = classifyPrimaryPlacement(p9hEval.undeterminedRecords, palace);
          const tb = taxonomyBucketOf(primary);
          const settled = postCode === 5 ? (postEval.hasExcludedExplicit ? 'settled_excluded' : 'settled_does_not_apply')
            : postCode === 6 ? 'preserved_hold'
            : `unexpected_code_${postCode}`;
          incObj(p10c02HoldPreservation, `${palaceId}|${tb}|${settled}`);
        }
      }
    }
  }
}

parentPort.postMessage({
  postBytes,
  palaceBySlot,
  cellMetrics,
  cellRemainingCauses,
  cellRemainingUnits,
  cellRemainingConvs,
  p10c01Decomp,
  p10c01TaiBachAll,
  p10c01Witnesses,
  p10c02Counts,
  p10c02Transitions,
  p10c02ClauseAttribution,
  p10c02HoldPreservation,
  p10c04PeerPairs,
  p10c04PeerWitnesses,
  p10c04ResolvedPeers,
  p10c05PriorityPalaceDecomp
});
