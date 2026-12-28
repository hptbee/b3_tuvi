// Worker thread for Phase 9A exhaustive 10,000-chart placement attribution (P9A-03).
// Initializes ONE published P2 executor + authorized record map per worker (zero duplicate warming)
// and traces every single major-star placement (14 per chart) to exact runtime outcome + primary cause + secondary tags.
import { parentPort, workerData } from 'node:worker_threads';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getStarById } from '../../backend/src/engine/starCatalog.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { readV3Inputs, readV3Text, V3_PATHS, deriveV3Release } from '../../backend/scripts/buildV3Release.mjs';
import {
  V3_RECORD_IDS,
  P3_FORMATION_UNIT_IDS,
  P3_FORMATION_PEER_STARS,
  unitIdOf,
  requiredPairPeerOf,
  tokenOf
} from '../../backend/src/knowledge/v3Release/v3Content.js';
import { createPublishedP2Executor } from '../../backend/src/knowledge/v3Release/v3Execution.js';
import { loadPublishedDomainAuthority } from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import {
  inspectAuthority,
  activeDecisions,
  COMBINED_AUTHORITY_MODE
} from '../../backend/src/knowledge/semantics/domainContracts/authority.js';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');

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

// Build authorized selection map matching v3Runtime.js byte-for-byte
const inputs = readV3Inputs();
const artifactText = readV3Text(REPO_ROOT, V3_PATHS.artifact);
const { artifact, evaluation } = deriveV3Release(inputs, { now: Date.now() });
const packet = JSON.parse(inputs.packet);
const evalById = new Map(evaluation.records.map((r) => [r.starId, r]));
const candById = new Map(artifact.candidates.map((r) => [r.candidateId, r]));
const packetById = new Map((packet.records ?? []).map((r) => [r.starId, r]));

const capability = loadPublishedDomainAuthority(REPO_ROOT);
const capReport = capability ? inspectAuthority(capability) : null;
const activeSet = capability ? activeDecisions(capability) : new Set();
const levelC2Active = Boolean(
  capReport
  && OWNER_MODES.has(capReport.mode)
  && capReport.adopted === true
  && capReport.simulated === false
  && LEVELC2_DECISION_KEYS.every((k) => activeSet.has(k))
);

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
  const seen = new Set(stars);
  for (const starId of seen) {
    const key = `${starId}|${r.publicContent.palace}`;
    let bucket = bySelection.get(key);
    if (!bucket) {
      bucket = [];
      bySelection.set(key, bucket);
    }
    bucket.push(r);
  }
}

// Single executor instance per worker; warm only major-star units!
const exec = createPublishedP2Executor(REPO_ROOT, { capability });
const majorAuthUnitIds = new Set();
for (const [key, bucket] of bySelection.entries()) {
  const starId = key.split('|')[0];
  if (MAJOR_STAR_INDEX.has(starId)) {
    for (const r of bucket) majorAuthUnitIds.add(r.unitId);
  }
}
exec.warmUnits?.([...majorAuthUnitIds]);

function servedUnderDecision(actual, unitId, declared) {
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
}

function isConventionFreeNeg(actual, unitId, released) {
  if (!(actual && actual.unitId === unitId && Array.isArray(actual.conventions) && !actual.conventions.length && (actual.result === 'DOES_NOT_APPLY' || actual.result === 'EXCLUDED'))) {
    return false;
  }
  if (released?.servedUnder && actual.domainContracts) {
    if (!capReport || actual.domainContracts.authorityMode !== capReport.mode || actual.domainContracts.adopted !== true || actual.domainContracts.simulated !== false) {
      return false;
    }
  }
  return true;
}

const isCleanFallbackNeg = (actual) => Boolean(!(actual?.domainContracts?.flags?.length) && !(actual?.domainContracts?.reasons?.length));

// Primary cause priority for multi-unit undetermined placements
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
  'BR-CONTEST',
  'BR_CONTEST',
  'CROSS_LINE_GRADE_CONTEST',
  'DN_GRADE_DISAGREE',
  'TU_HOA_PROFILE_DEPENDENT',
  'RULE_E_CONTESTED',
  'CONTESTED'
]);

const MISSING_FACT_REASON_SET = new Set([
  'HOST_STARS_INVENTORY_INCOMPLETE',
  'INPUT_MISSING',
  'NO_REFERENT',
  'MISSING_CALCULATION_DEPENDENCY'
]);

const UNSUPPORTED_PROFILE_REASON_SET = new Set([
  'PROFILE_NOT_BOUND',
  'TU_HOA_DECADAL_OUT_OF_SCOPE',
  'TU_HOA_CASTING_PROFILE_MISMATCH',
  'PROFILE_PIN_MISMATCH'
]);

const DEFECT_REASON_SET = new Set([
  'FORCE_PATH_MISSING',
  'P2_DECISION_NOT_USED',
  'CONTRACT_AUTHORITY_INVALID',
  'INVALID_LEAF',
  'UNKNOWN_OPERATOR',
  'MALFORMED_NODE',
  'EVALUATION_FAILED'
]);

function isDisputedToken(tok) {
  if (!tok) return false;
  return DISPUTED_REASON_SET.has(tok) || tok.startsWith('SEAT_LABEL:CONTESTED:') || tok.includes('CONTEST');
}

function isConventionToken(tok) {
  if (!tok) return false;
  return (
    tok === 'CONVENTION_OPEN'
    || tok === 'CONVENTION_ALTERNATIVE_UNCOMPUTABLE'
    || tok === 'REVIEW_WITHHELD_NOT_LIFTABLE'
    || tok.startsWith('CONVENTION_NOT_ADOPTED:')
    || tok.startsWith('DOMAIN_CONTRACT_GROUP_NOT_COVERED:')
    || tok.startsWith('P2_DECISION_PENDING:')
    || tok.startsWith('WAVE1_AUTHORITY_PENDING:')
    || tok.startsWith('WAVE2_AUTHORITY_PENDING:')
    || tok.startsWith('SCOPE_1')
    || tok.startsWith('SCOPE-1')
  );
}

/**
 * Classifies ONE undetermined unit evaluation into { primaryCause, subCause, secondaryTags, conventionIds }.
 */
function classifyUndeterminedUnit(record, actual) {
  const unitId = record.unitId;
  if (!actual) {
    return {
      primaryCause: 'IMPLEMENTATION_DEFECT',
      subCause: 'EXECUTOR_RETURNED_NULL',
      secondaryTags: [],
      conventionIds: []
    };
  }

  const res = actual.result;
  const intr = actual.intrinsicResult ?? res;
  const convs = Array.isArray(actual.conventions) ? actual.conventions : [];
  const dcR = Array.isArray(actual.domainContracts?.reasons) ? actual.domainContracts.reasons : [];
  const dcF = Array.isArray(actual.domainContracts?.flags) ? actual.domainContracts.flags : [];
  const errs = Array.isArray(actual.errors) ? actual.errors.map((e) => e?.code).filter(Boolean) : [];
  const unres = Array.isArray(actual.unresolved) ? actual.unresolved : [];
  const peers = Array.isArray(actual.peers) ? actual.peers : [];

  const unresTokens = [];
  for (const u of unres) {
    const cReasons = Array.isArray(u.contract?.reasons) ? u.contract.reasons : [];
    if (cReasons.length) {
      for (const cr of cReasons) unresTokens.push(cr);
    } else if (u.reasonCode) {
      unresTokens.push(u.reasonCode);
    } else if (u.blocker) {
      unresTokens.push(u.blocker);
    } else if (u.op) {
      unresTokens.push(`OP:${u.op}`);
    }
  }
  const allTokens = [...errs, ...dcR, ...unresTokens];
  const secondaryTags = [];
  const pushTag = (t) => {
    if (t && !secondaryTags.includes(t)) secondaryTags.push(t);
  };

  // 1. Calendar hold
  const calTok = allTokens.find((t) => t.startsWith('CALENDAR_CERTAINTY_'));
  if (calTok) {
    return { primaryCause: 'CALENDAR_HOLD', subCause: calTok, secondaryTags, conventionIds: [...convs] };
  }

  // 2. Implementation defect
  const defTok = allTokens.find((t) => DEFECT_REASON_SET.has(t));
  if (defTok) {
    return { primaryCause: 'IMPLEMENTATION_DEFECT', subCause: defTok, secondaryTags, conventionIds: [...convs] };
  }

  // 3. Missing fact
  const missTok = allTokens.find((t) => MISSING_FACT_REASON_SET.has(t) || t.startsWith('PALACE_NOT_FOUND:') || t.startsWith('INVALID_PALACE_BRANCH:'));
  if (missTok) {
    return { primaryCause: 'MISSING_FACT', subCause: missTok, secondaryTags, conventionIds: [...convs] };
  }

  // 4. Unsupported profile
  const profTok = allTokens.find((t) => UNSUPPORTED_PROFILE_REASON_SET.has(t) || t.startsWith('PROFILE_PIN_'));
  if (profTok) {
    return { primaryCause: 'UNSUPPORTED_PROFILE', subCause: profTok, secondaryTags, conventionIds: [...convs] };
  }

  // 5. Rule-E CONTESTED or Rule-E peer downgrade
  if (res === 'CONTESTED') {
    const contestedPeers = peers.filter((p) => p.live || p.result === 'APPLIES' || p.result === 'APPLIES_UNDER_CONVENTION').map((p) => p.unitId);
    for (const cp of contestedPeers.slice(0, 3)) pushTag(`CONTESTED_PEER:${cp}`);
    return { primaryCause: 'DISPUTED_RULE', subCause: 'RULE_E_CONTESTED', secondaryTags, conventionIds: [...convs] };
  }
  if (res === 'UNRESOLVED' && intr !== 'UNRESOLVED' && intr !== 'CONTESTED' && intr !== 'NOT_EVALUABLE') {
    const blockingPeers = peers.filter((p) => p.live || p.result === 'UNRESOLVED' || p.result === 'CONTESTED');
    for (const bp of blockingPeers.slice(0, 3)) pushTag(`RULE_E_PEER:${bp.unitId}:${bp.result}`);
    if (convs.length) pushTag(`SECONDARY_CONV:${convs.join('+')}`);
    return { primaryCause: 'DISPUTED_RULE', subCause: 'RULE_E_LIVE_PEER_HOLD', secondaryTags, conventionIds: [...convs] };
  }

  // 6. Determinate intrinsic result blocked ONLY by decisive unlifted conventions (e.g. SCOPE-1, EX-1, B3-ADJ-v1-016, CO-1)
  if ((res === 'DOES_NOT_APPLY' || res === 'EXCLUDED' || res === 'APPLIES_UNDER_CONVENTION' || res === 'APPLIES') && convs.length > 0) {
    pushTag(`INTRINSIC_RESULT:${res}`);
    for (const r of dcR) pushTag(`SECONDARY_DC_REASON:${r}`);
    for (const u of unresTokens) pushTag(`SECONDARY_UNRESOLVED:${u}`);
    return {
      primaryCause: 'UNLIFTED_CONVENTION',
      subCause: `CONVENTION:${convs.join('+')}`,
      secondaryTags,
      conventionIds: [...convs]
    };
  }

  // 7. Disputed rule on UNRESOLVED (BR-CONTEST, CROSS_LINE_GRADE_CONTEST, DN_GRADE_DISAGREE, TU_HOA_PROFILE_DEPENDENT, etc.)
  const dispTok = allTokens.find(isDisputedToken);
  if (res === 'UNRESOLVED' && dispTok) {
    for (const c of convs) pushTag(`SECONDARY_CONV:${c}`);
    for (const u of unresTokens) if (u !== dispTok) pushTag(`SECONDARY_UNRESOLVED:${u}`);
    return { primaryCause: 'DISPUTED_RULE', subCause: dispTok, secondaryTags, conventionIds: [...convs] };
  }

  // 8. Unlifted convention / pending authority on UNRESOLVED or APPLIES_UNDER_CONVENTION with flags
  const convTok = allTokens.find(isConventionToken);
  if (convTok) {
    for (const c of convs) pushTag(`DECISIVE_CONV:${c}`);
    for (const u of unresTokens) if (u !== convTok) pushTag(`SECONDARY_UNRESOLVED:${u}`);
    const convIds = [...convs];
    if (convTok === 'CONVENTION_OPEN' && convIds.length > 0) {
      return {
        primaryCause: 'UNLIFTED_CONVENTION',
        subCause: `CONVENTION_OPEN:${convIds.join('+')}`,
        secondaryTags,
        conventionIds: convIds
      };
    }
    return {
      primaryCause: 'UNLIFTED_CONVENTION',
      subCause: convTok,
      secondaryTags,
      conventionIds: convIds
    };
  }

  if (res === 'APPLIES_UNDER_CONVENTION' && convs.length === 0) {
    if (dcF.length > 0) {
      return { primaryCause: 'UNLIFTED_CONVENTION', subCause: `DC_FLAG:${dcF.join('+')}`, secondaryTags, conventionIds: [] };
    }
    if (dcR.length > 0) {
      const dr = dcR[0];
      if (isDisputedToken(dr)) return { primaryCause: 'DISPUTED_RULE', subCause: dr, secondaryTags, conventionIds: [] };
      return { primaryCause: 'LEFT_UNRESOLVED_OPERAND', subCause: dr, secondaryTags, conventionIds: [] };
    }
    return { primaryCause: 'UNLIFTED_CONVENTION', subCause: 'UNDECLARED_CONVENTION_LIFT', secondaryTags, conventionIds: [] };
  }

  // 9. Left-unresolved AST operand / formation unresolved
  if (res === 'UNRESOLVED') {
    for (const c of convs) pushTag(`SECONDARY_CONV:${c}`);
    if (unresTokens.length > 0) {
      const uniqueToks = [...new Set(unresTokens)].sort();
      for (const extra of uniqueToks.slice(1)) pushTag(`ADDITIONAL_OPERAND:${extra}`);
      return {
        primaryCause: 'LEFT_UNRESOLVED_OPERAND',
        subCause: uniqueToks[0],
        secondaryTags,
        conventionIds: [...convs]
      };
    }
    if (dcR.length > 0) {
      return {
        primaryCause: 'LEFT_UNRESOLVED_OPERAND',
        subCause: dcR[0],
        secondaryTags,
        conventionIds: [...convs]
      };
    }
    if (isFormationRecord(record)) {
      return {
        primaryCause: 'LEFT_UNRESOLVED_OPERAND',
        subCause: `FORMATION_UNRESOLVED:${unitId}`,
        secondaryTags,
        conventionIds: [...convs]
      };
    }
    if (errs.length > 0) {
      return {
        primaryCause: 'LEFT_UNRESOLVED_OPERAND',
        subCause: errs[0],
        secondaryTags,
        conventionIds: [...convs]
      };
    }
  }

  return {
    primaryCause: 'UNEXPLAINED',
    subCause: `RES:${res}|INTR:${intr}|UNIT:${unitId}`,
    secondaryTags: [JSON.stringify({ convs, dcR, dcF, errs, unresTokens }).slice(0, 160)],
    conventionIds: [...convs]
  };
}

/**
 * Classifies a `no_applicable` (code 5) placement into VALID_NEGATIVE vs MISSING_CLAUSE.
 */
function classifyNoApplicablePlacement(explicitEvaluations, observedMajors, branchId) {
  const hostSet = new Set(observedMajors);
  const hostConfigTag = `HOST_CONFIG:${observedMajors.join('+')}`;
  const branchTag = `BRANCH:${branchId}`;

  // 1. If any explicit unit legitimately returned EXCLUDED -> VALID_NEGATIVE (LEGITIMATE_EXCLUSION)
  const excludedUnits = explicitEvaluations.filter((e) => e.actual?.result === 'EXCLUDED');
  if (excludedUnits.length > 0) {
    const exclOps = new Set();
    for (const eu of excludedUnits) {
      for (const dn of eu.actual?.determiningNodes ?? []) {
        if (dn.side === 'exclusion' && dn.status === 'MATCH' && dn.op !== 'and' && dn.op !== 'or') {
          exclOps.add(dn.op);
        }
      }
    }
    const opList = [...exclOps].sort();
    return {
      primaryCause: 'VALID_NEGATIVE',
      subCause: opList.length ? `LEGITIMATE_EXCLUSION:${opList[0]}` : 'LEGITIMATE_EXCLUSION',
      secondaryTags: [hostConfigTag, branchTag, ...opList.map((o) => `EXCL_OP:${o}`)],
      driverUnitId: excludedUnits[0].record.unitId
    };
  }

  // 2. Inspect DOES_NOT_APPLY explicit units: did ANY unit match the observed (major-host, branch) configuration?
  let coveringUnit = null;
  let coveringFalseOps = [];
  let anyFailedMajorCohost = false;
  let anyFailedHostStars = false;
  let anyFailedBranch = false;
  const allMissingDrivers = [];

  for (const ev of explicitEvaluations) {
    const det = ev.actual?.determiningNodes ?? [];
    const leafNoMatch = det.filter((dn) => dn.side === 'condition' && dn.status === 'NO_MATCH' && dn.op !== 'and' && dn.op !== 'or' && dn.op !== 'not');
    const ops = leafNoMatch.map((dn) => dn.op);

    const failedHostStars = ops.includes('host_stars');
    const missingReqMajorCohost = ev.record.majorCohostStarIds.some((mid) => !hostSet.has(mid));
    const failedMajorCohost = missingReqMajorCohost && (ops.includes('same_palace') || ops.includes('star_in_palace') || ops.length === 0);
    const failedBranch = ops.includes('branch');

    if (failedHostStars) anyFailedHostStars = true;
    if (failedMajorCohost) anyFailedMajorCohost = true;
    if (failedBranch) anyFailedBranch = true;

    if (!failedHostStars && !failedMajorCohost && !failedBranch) {
      if (!coveringUnit) {
        coveringUnit = ev.record.unitId;
        coveringFalseOps = [...new Set(ops)].sort();
      }
    } else {
      allMissingDrivers.push({ unitId: ev.record.unitId, failedHostStars, failedMajorCohost, failedBranch, ops });
    }
  }

  if (coveringUnit) {
    const mainOp = coveringFalseOps[0] ?? 'modifier';
    return {
      primaryCause: 'VALID_NEGATIVE',
      subCause: `CONDITION_FALSE:${mainOp}`,
      secondaryTags: [hostConfigTag, branchTag, ...coveringFalseOps.map((o) => `FALSE_OP:${o}`)],
      driverUnitId: coveringUnit
    };
  }

  // 3. No explicit unit covered the observed (major-host, branch) configuration -> MISSING_CLAUSE!
  let subCause = 'MISSING_EXPLICIT_CELL_CLAUSE';
  if (explicitEvaluations.length > 0) {
    if ((anyFailedMajorCohost || anyFailedHostStars) && observedMajors.length === 1) {
      subCause = 'MISSING_SOLO_CLAUSE';
    } else if ((anyFailedMajorCohost || anyFailedHostStars) && observedMajors.length > 1) {
      subCause = 'MISSING_COHOST_CLAUSE';
    } else if (anyFailedBranch) {
      subCause = 'MISSING_BRANCH_CLAUSE';
    }
  }

  const secondaryTags = [hostConfigTag, branchTag];
  if (anyFailedBranch && subCause !== 'MISSING_BRANCH_CLAUSE') secondaryTags.push('ALSO_BRANCH_UNCOVERED');
  if (anyFailedHostStars) secondaryTags.push('FAILED_OP:host_stars');
  if (anyFailedMajorCohost) secondaryTags.push('FAILED_OP:major_cohost');

  return {
    primaryCause: 'MISSING_CLAUSE',
    subCause,
    secondaryTags,
    driverUnitId: allMissingDrivers[0]?.unitId ?? (explicitEvaluations[0]?.record.unitId ?? 'NONE')
  };
}

function incObj(obj, key, delta = 1) {
  obj[key] = (obj[key] ?? 0) + delta;
}

const { sliceEntries } = workerData;
const totalSlots = sliceEntries.length * 14;
const outcomeBytes = new Uint8Array(totalSlots);
const palaceBySlot = new Array(totalSlots);

// Aggregators returned to main thread
const noApplicableByCause = Object.create(null);
const noApplicableBySubCause = Object.create(null);
const notEvaluableByCause = Object.create(null);
const notEvaluableBySubCause = Object.create(null);
const undetPeerByCause = Object.create(null);
const undetPeerBySubCause = Object.create(null);

const byPalaceCause = Object.create(null); // `${palaceId}|${outcomeGroup}|${primaryCause}` -> count
const conventionBreakdown = Object.create(null); // `${outcomeGroup}|${convId}` -> placement count (dedup per placement)
const unitReasonVolume = Object.create(null); // `${outcomeGroup}|${cellKey}|${unitId}|${primaryCause}|${subCause}` -> count
const cellCauseBreakdown = Object.create(null); // `${cellKey}|${outcomeGroup}|${primaryCause}|${subCause}` -> count
const cellHostConfigBreakdown = Object.create(null); // `${cellKey}|${outcomeGroup}|${hostConfig}|${primaryCause}|${subCause}` -> count

// Special deep-dive trackers
const thienLuongTaiBach = Object.create(null);
const thamLangQuanLoc = Object.create(null);
const menhUndetPeers = Object.create(null);

// Witnesses: first observed example per (outcomeGroup|primaryCause) and per primaryCause
const witnessesByCause = Object.create(null);
const witnessesByGroupCause = Object.create(null);

// Feasibility trackers (unique placements per category)
const feasibilityBuckets = Object.create(null);

for (let i = 0; i < sliceEntries.length; i += 1) {
  const entry = sliceEntries[i];
  const cast = normalizedChartCastOf({ name: '', ...entry.input });
  if (!cast?.chart?.ok) {
    for (let s = 0; s < 14; s += 1) {
      outcomeBytes[i * 14 + s] = 8;
      palaceBySlot[i * 14 + s] = '';
    }
    continue;
  }
  const chart = cast.chart;
  const prepared = exec.prepare(chart, cast.calculationIdentity);

  for (const palace of chart.palaces) {
    const majorsInPalace = palace.stars
      .filter((st) => st.category === 'chinh_tinh')
      .map((st) => st.starId)
      .sort();
    const hostConfig = majorsInPalace.join('+');

    for (const star of palace.stars) {
      if (star.category !== 'chinh_tinh') continue;
      const sIdx = MAJOR_STAR_INDEX.get(star.starId);
      if (sIdx === undefined) continue;
      const slot = i * 14 + sIdx;
      const palaceId = palace.functionId;
      palaceBySlot[slot] = palaceId;
      const cellKey = `${star.starId}|${palaceId}`;

      const rawMatches = bySelection.get(cellKey);
      if (!rawMatches?.length) {
        outcomeBytes[slot] = 5;
        incObj(noApplicableByCause, 'MISSING_CLAUSE');
        incObj(noApplicableBySubCause, 'MISSING_EXPLICIT_CELL_CLAUSE');
        incObj(byPalaceCause, `${palaceId}|no_applicable|MISSING_CLAUSE`);
        incObj(unitReasonVolume, `no_applicable|${cellKey}|NONE|MISSING_CLAUSE|MISSING_EXPLICIT_CELL_CLAUSE`);
        continue;
      }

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
        let actual = null;
        try {
          actual = exec(chart, released.unitId, 'COMPUTED', {
            ...(released.servedUnder ? { underDecision: true } : {}),
            calculationIdentity: cast.calculationIdentity,
            preparedChart: prepared
          });
        } catch {
          actual = null;
        }
        return actual;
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
      outcomeBytes[slot] = code;

      // Track special deep dives for clean outcomes too
      if (cellKey === 'thien_luong|tai_bach' && code <= 3) {
        incObj(thienLuongTaiBach, `CLEAN:${code}|${hostConfig}|B${palace.branchId}`);
      }
      if (cellKey === 'tham_lang|quan_loc' && code <= 3) {
        incObj(thamLangQuanLoc, `CLEAN:${code}|${hostConfig}|B${palace.branchId}`);
      }

      if (code === 5) {
        const attr = classifyNoApplicablePlacement(explicitEvaluations, majorsInPalace, palace.branchId);
        incObj(noApplicableByCause, attr.primaryCause);
        incObj(noApplicableBySubCause, `${attr.primaryCause}|${attr.subCause}`);
        incObj(byPalaceCause, `${palaceId}|no_applicable|${attr.primaryCause}`);
        incObj(unitReasonVolume, `no_applicable|${cellKey}|${attr.driverUnitId}|${attr.primaryCause}|${attr.subCause}`);
        incObj(cellCauseBreakdown, `${cellKey}|no_applicable|${attr.primaryCause}|${attr.subCause}`);
        incObj(cellHostConfigBreakdown, `${cellKey}|no_applicable|${hostConfig}|${attr.primaryCause}|${attr.subCause}`);

        // Feasibility: MISSING_CLAUSE is potentially attainable via new pure-J2/W1 clauses; VALID_NEGATIVE is structurally excluded
        if (attr.primaryCause === 'MISSING_CLAUSE') {
          incObj(feasibilityBuckets, `NO_APPLICABLE_MISSING_CLAUSE:${palaceId}`);
        } else {
          incObj(feasibilityBuckets, `NO_APPLICABLE_VALID_NEGATIVE:${palaceId}`);
        }

        if (cellKey === 'tham_lang|quan_loc') {
          incObj(thamLangQuanLoc, `NO_APP|${attr.primaryCause}|${attr.subCause}|${hostConfig}|B${palace.branchId}`);
        }
        if (cellKey === 'thien_luong|tai_bach') {
          incObj(thienLuongTaiBach, `NO_APP|${attr.primaryCause}|${attr.subCause}|${hostConfig}|B${palace.branchId}`);
        }

        const gk = `no_applicable|${attr.primaryCause}`;
        if (!witnessesByCause[attr.primaryCause]) {
          witnessesByCause[attr.primaryCause] = {
            corpusId: entry.id,
            input: entry.input,
            selection: { starId: star.starId, palaceId },
            outcome: 'no_applicable',
            primaryCause: attr.primaryCause,
            subCause: attr.subCause,
            secondaryTags: attr.secondaryTags,
            driverUnitId: attr.driverUnitId,
            chartFacts: { majorsInPalace, branchId: palace.branchId, stem: chart.lunar.canIndex, cuc: chart.cuc.number }
          };
        }
        if (!witnessesByGroupCause[gk]) {
          witnessesByGroupCause[gk] = witnessesByCause[attr.primaryCause];
        }
      } else if (code === 6 || code === 4) {
        const outcomeGroup = code === 6 ? 'not_evaluable' : 'released_with_undetermined_peers';
        const unitCauses = undeterminedRecords.map(({ record, actual }) => ({
          unitId: record.unitId,
          result: actual?.result ?? null,
          intrinsicResult: actual?.intrinsicResult ?? null,
          ...classifyUndeterminedUnit(record, actual)
        }));

        // Deterministically pick primary cause by CAUSE_PRIORITY then unitId
        unitCauses.sort((a, b) =>
          (CAUSE_PRIORITY[a.primaryCause] - CAUSE_PRIORITY[b.primaryCause])
          || a.unitId.localeCompare(b.unitId)
        );
        const primary = unitCauses[0];
        const allSecondary = new Set(primary.secondaryTags);
        const placementConvs = new Set(primary.conventionIds);
        for (let k = 1; k < unitCauses.length; k += 1) {
          const uc = unitCauses[k];
          if (uc.primaryCause !== primary.primaryCause) allSecondary.add(`PEER_CAUSE:${uc.primaryCause}`);
          if (uc.subCause !== primary.subCause) allSecondary.add(`PEER_SUB:${uc.subCause}`);
          for (const cid of uc.conventionIds) placementConvs.add(cid);
        }

        if (code === 6) {
          incObj(notEvaluableByCause, primary.primaryCause);
          incObj(notEvaluableBySubCause, `${primary.primaryCause}|${primary.subCause}`);
        } else {
          incObj(undetPeerByCause, primary.primaryCause);
          incObj(undetPeerBySubCause, `${primary.primaryCause}|${primary.subCause}`);
        }
        incObj(byPalaceCause, `${palaceId}|${outcomeGroup}|${primary.primaryCause}`);
        incObj(unitReasonVolume, `${outcomeGroup}|${cellKey}|${primary.unitId}|${primary.primaryCause}|${primary.subCause}`);
        incObj(cellCauseBreakdown, `${cellKey}|${outcomeGroup}|${primary.primaryCause}|${primary.subCause}`);
        incObj(cellHostConfigBreakdown, `${cellKey}|${outcomeGroup}|${hostConfig}|${primary.primaryCause}|${primary.subCause}`);

        for (const cid of placementConvs) {
          incObj(conventionBreakdown, `${outcomeGroup}|${cid}`);
        }

        // Feasibility tracking
        if (code === 6) {
          incObj(feasibilityBuckets, `NOT_EVAL_${primary.primaryCause}:${palaceId}`);
        } else {
          incObj(feasibilityBuckets, `UNDET_PEER_${primary.primaryCause}:${palaceId}`);
        }

        if (cellKey === 'thien_luong|tai_bach') {
          incObj(thienLuongTaiBach, `${outcomeGroup}|${primary.primaryCause}|${primary.subCause}|${hostConfig}|B${palace.branchId}`);
        }
        if (cellKey === 'tham_lang|quan_loc') {
          incObj(thamLangQuanLoc, `${outcomeGroup}|${primary.primaryCause}|${primary.subCause}|${hostConfig}|B${palace.branchId}`);
        }
        if (palaceId === 'menh' && code === 4) {
          const servedIds = servedEntries.map((x) => x.unitId).sort().join('+');
          const undetIds = unitCauses.map((u) => u.unitId).sort().join('+');
          incObj(menhUndetPeers, `${star.starId}|${primary.primaryCause}|${primary.subCause}|served:${servedIds}|undet:${undetIds}`);
        }

        const gk = `${outcomeGroup}|${primary.primaryCause}`;
        const witnessObj = {
          corpusId: entry.id,
          input: entry.input,
          selection: { starId: star.starId, palaceId },
          outcome: outcomeGroup,
          primaryCause: primary.primaryCause,
          subCause: primary.subCause,
          secondaryTags: [...allSecondary].sort().slice(0, 12),
          driverUnitId: primary.unitId,
          servedUnitIds: servedEntries.map((x) => x.unitId),
          undeterminedUnits: unitCauses.map((u) => ({
            unitId: u.unitId,
            result: u.result,
            intrinsicResult: u.intrinsicResult,
            primaryCause: u.primaryCause,
            subCause: u.subCause,
            conventionIds: u.conventionIds
          })),
          chartFacts: { majorsInPalace, branchId: palace.branchId, stem: chart.lunar.canIndex, cuc: chart.cuc.number }
        };
        if (!witnessesByCause[primary.primaryCause]) witnessesByCause[primary.primaryCause] = witnessObj;
        if (!witnessesByGroupCause[gk]) witnessesByGroupCause[gk] = witnessObj;
      }
    }
  }
}

parentPort.postMessage({
  outcomeBytes,
  palaceBySlot,
  noApplicableByCause,
  noApplicableBySubCause,
  notEvaluableByCause,
  notEvaluableBySubCause,
  undetPeerByCause,
  undetPeerBySubCause,
  byPalaceCause,
  conventionBreakdown,
  unitReasonVolume,
  cellCauseBreakdown,
  cellHostConfigBreakdown,
  thienLuongTaiBach,
  thamLangQuanLoc,
  menhUndetPeers,
  witnessesByCause,
  witnessesByGroupCause,
  feasibilityBuckets
});
