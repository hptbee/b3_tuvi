#!/usr/bin/env node
// Fail-closed Post-Adoption Wave Activation Dry-Run Planner for Wave 7 supporting cohorts (Anti 1).
// Strictly INERT and read-only: never mutates v3-release.v1.json, adoptionPins*.json, v3Runtime.js, or research files,
// never fabricates Owner authority, and always enforces publication="WITHHELD" and registeredInV3Release=false.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMBINED_AUTHORITY_MODE } from '../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { AUTHORITY_MODES } from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { canonicalJson } from '../../backend/src/knowledge/stars/starContent.js';
import { UNVERIFIED_SOURCE_NOTE } from '../../frontend/src/tuvi/publicProvenance.js';
import { CONTEXT_STAR_NAMES } from '../../frontend/src/tuvi/publicStarIdentities.js';
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';
import { buildWave7SupportingQueue } from './build-wave7-supporting-queue.mjs';
import { CANONICAL_14_BATCH_MANIFEST_PATHS } from './optimize-supporting-release-waves.mjs';
import {
  DEFAULT_REPO_ROOT,
  preflightSupportingBatches,
  resolvePreflightAuthority,
} from './preflight-supporting-batches.mjs';

export const ACTIVATION_PLAN_SCHEMA = 'b3.wave7-supporting-activation-plan/1';
export const DEFAULT_WAVE_ID = 'WAVE_7_1_SUPCTX_CLEAN_J2';

const FORBIDDEN_CLI_FLAG_RE = /^--(?:mock|simulate|allow|force|override|release)/i;

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Set) && !(v instanceof Map);

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const v of Object.values(value)) deepFreeze(v);
    Object.freeze(value);
  }
  return value;
}

function loadRawCandidatesByUnitId(repoRoot) {
  const map = new Map();
  for (const relPath of CANONICAL_14_BATCH_MANIFEST_PATHS) {
    const absPath = path.join(repoRoot, relPath);
    const doc = JSON.parse(lf(fs.readFileSync(absPath, 'utf8')));
    for (const cand of doc.candidates ?? []) {
      const unitId = cand?.unitId ?? cand?.conditionsAndExceptions?.p2Unit?.unitId;
      if (unitId) map.set(unitId, cand);
    }
  }
  return map;
}

function extractCohostStarIds(rawCand, preCand) {
  if (Array.isArray(rawCand?.anchors?.cohostStarIds)) {
    return [...rawCand.anchors.cohostStarIds];
  }
  const stars = new Set();
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if ((node.op === 'and' || node.op === 'or') && Array.isArray(node.items)) {
      for (const child of node.items) walk(child);
    } else if (node.op === 'supgrp_cohost' && Array.isArray(node.stars)) {
      for (const s of node.stars) {
        if (typeof s === 'string' && s !== preCand.starId) stars.add(s);
      }
    }
  };
  walk(rawCand?.conditionsAndExceptions?.p2Unit?.predicate ?? rawCand?.p2Unit?.predicate);
  return [...stars];
}

function validateCandidateDto(rawCand, preCand) {
  const cohostStarIds = extractCohostStarIds(rawCand, preCand);
  const starKnown = Object.hasOwn(CONTEXT_STAR_NAMES, preCand.starId);
  if (!starKnown) {
    return {
      ok: false,
      cohostStarIds,
      polarity: null,
      error: {
        code: 'DTO_UNKNOWN_HOST_STAR',
        unitId: preCand.unitId,
        starId: preCand.starId,
        palace: preCand.palace,
        detail: `Host star "${String(preCand.starId)}" is not in CONTEXT_STAR_NAMES`,
      },
    };
  }

  for (const cohostId of cohostStarIds) {
    if (cohostId === preCand.starId || !Object.hasOwn(CONTEXT_STAR_NAMES, cohostId)) {
      return {
        ok: false,
        cohostStarIds,
        polarity: null,
        error: {
          code: 'DTO_INVALID_COHOST_STAR',
          unitId: preCand.unitId,
          starId: preCand.starId,
          palace: preCand.palace,
          detail: `Invalid cohostStarId "${String(cohostId)}" for host "${preCand.starId}"`,
        },
      };
    }
  }

  if (new Set(cohostStarIds).size !== cohostStarIds.length) {
    return {
      ok: false,
      cohostStarIds,
      polarity: null,
      error: {
        code: 'DTO_DUPLICATE_COHOST_STAR',
        unitId: preCand.unitId,
        starId: preCand.starId,
        palace: preCand.palace,
        detail: `Duplicate cohostStarIds on ${preCand.unitId}`,
      },
    };
  }

  const rawPol = rawCand?.clausePolarity?.publicPolarity
    ?? rawCand?.clausePolarity?.overallValence
    ?? rawCand?.clausePolarity?.valence
    ?? null;
  const polarity = typeof rawPol === 'string' ? rawPol.trim().toLowerCase() : null;
  if (!['favourable', 'unfavourable', 'mixed', 'neutral'].includes(polarity)) {
    return {
      ok: false,
      cohostStarIds,
      polarity,
      error: {
        code: 'DTO_INVALID_POLARITY',
        unitId: preCand.unitId,
        starId: preCand.starId,
        palace: preCand.palace,
        detail: `Missing or unsupported public polarity ${JSON.stringify(rawPol)} on ${preCand.unitId}`,
      },
    };
  }

  const ed = isPlainObject(rawCand?.editorial) ? rawCand.editorial : {};
  const selection = { starId: preCand.starId, palaceId: preCand.palace };
  const syntheticPayload = {
    schema: 'b3.v3-public-interpretations/2',
    availability: 'released',
    selection,
    undetermined: false,
    interpretations: [
      {
        starId: preCand.starId,
        palace: preCand.palace,
        cohostStarIds,
        polarity,
        paragraphs: ed.paragraphs,
        conditionVi: ed.conditionVi,
        exclusionVi: ed.exclusionVi,
        cautionVi: ed.cautionVi,
        sourceExplanationVi: ed.detailVi,
        relationNoticeVi: ed.relationNoticeVi,
        attributionVi: ed.attributionVi,
        sourceDisclosureVi: ed.sourceDisclosureVi,
        applicability: 'APPLIES',
        provenance: {
          sourceAuthentication: 'unverified',
          noteVi: UNVERIFIED_SOURCE_NOTE,
        },
      },
    ],
  };

  const normalized = normalizeV3PublicInterpretations(syntheticPayload, selection);
  if (normalized?.status !== 'available' || normalized.interpretations?.length !== 1) {
    return {
      ok: false,
      cohostStarIds,
      polarity,
      error: {
        code: 'DTO_PUBLIC_HYGIENE_FAILED',
        unitId: preCand.unitId,
        starId: preCand.starId,
        palace: preCand.palace,
        detail: `normalizeV3PublicInterpretations returned status="${String(normalized?.status)}" for ${preCand.unitId}`,
      },
    };
  }

  return {
    ok: true,
    cohostStarIds,
    polarity,
    error: null,
  };
}

function buildPostAdoptionChecklist({
  waveId,
  requiredContracts,
  requiredDecisions,
  missingDecisions,
  selectedCandidates,
  hasPlanErrors,
  activationAuthorized,
}) {
  const unitCount = selectedCandidates.length;
  const contractsLabel = requiredContracts.join(', ') || 'NONE';
  const step1Status = hasPlanErrors
    ? 'BLOCKED_BY_PLAN_ERRORS'
    : missingDecisions.length === 0 && activationAuthorized
      ? 'SATISFIED_UNDER_LIVE_AUTHORITY'
      : 'PENDING_OWNER_ADOPTION';
  const postStepStatus = activationAuthorized ? 'READY_FOR_EXECUTION' : 'BLOCKED_AWAITING_PRIOR_STEPS';

  return [
    {
      order: 1,
      stepId: 'authority_adoption_pin_update',
      title: `Owner adoption & reviewed AUTHORITY_V2 pin update for ${waveId}`,
      status: step1Status,
      requiredContracts,
      requiredDecisions,
      missingDecisions,
      description: `Record explicit Owner adoption for ${contractsLabel} (${requiredDecisions.join(', ')}), materialize docs/planning/adoption/v2/AUTHORITY_V2.scope-*.json and *.adoption.v2.json pins, update adoptionPins.v2.json / authorityV2.js, and advance V3_DOMAIN_AUTHORITY_V2_BASE in a reviewed PR.`,
    },
    {
      order: 2,
      stepId: 'cohort_registration_withheld',
      title: `Register ${unitCount} selected ${waveId} unit(s) into v3Inputs.js as WITHHELD`,
      status: postStepStatus,
      description: `Register only the ${unitCount} active selected candidate(s) (excluding dropped mutual-exclusion alternatives and keeping P2:loc_ton:dien_trach:1 WITHHELD / HOLD_DO_NOT_SUBMIT) with publication="WITHHELD" and registeredInV3Release starts false until release build.`,
    },
    {
      order: 3,
      stepId: 'canonical_v3_build_check',
      title: 'Rebuild canonical v3-release.v1.json and confirm every new unit starts WITHHELD',
      status: postStepStatus,
      description: 'Run node backend/scripts/buildV3Release.mjs and verify contentDigest generation while keeping all newly registered units WITHHELD pending fresh digest-bound AI editorial review.',
    },
    {
      order: 4,
      stepId: 'prepare_ai_review_bundles',
      title: 'Run preflight & emit SHA-256 bound Anti-1 editorial review bundles',
      status: postStepStatus,
      description: 'Run node scripts/release/preflight-supporting-batches.mjs over the exact selected active wave subset until preflightValid=true and promotionAuthorized=true, producing deterministic review bundles.',
    },
    {
      order: 5,
      stepId: 'independent_gemini_editorial_review',
      title: 'Dispatch independent default-tier Gemini editorial review (b3-release-policy/3)',
      status: postStepStatus,
      description: 'Submit each digest-bound unit to authorized default-tier Gemini editorial reviewers (gemini-4-carbon-high / gemini-4-hydrogen-high under OD-REV-DEFAULT-AGY-01) verifying OD-INTERP-01, OD-INTERP-02, and PROVENANCE_NOTE_VI compliance.',
    },
    {
      order: 6,
      stepId: 'record_ai_review_and_release_build',
      title: 'Record AI review ledger decisions and rebuild v3-release.v1.json',
      status: postStepStatus,
      description: 'Record genuine signed-off Gemini review reports/ledger entries bound to exact contentDigests and rebuild v3-release.v1.json so approved records transition cleanly to RELEASED.',
    },
    {
      order: 7,
      stepId: 'runtime_served_and_http_verification',
      title: 'Verify runtime serving, authority gating, and real chart-to-API/UI tests',
      status: postStepStatus,
      description: 'Run backend unit/integration tests and real server-cast chart HTTP/DTO verification confirming matching charts serve the newly released supporting readings and nonmatching/uncertain charts remain safe.',
    },
  ];
}

/**
 * Deterministic, fail-closed post-adoption wave activation dry-run planner (INERT).
 */
export function planWave7SupportingActivation(options = {}) {
  const repoRoot = options?.repoRoot ? path.resolve(options.repoRoot) : DEFAULT_REPO_ROOT;
  const auth = resolvePreflightAuthority(repoRoot, options);

  const waveId = options.wave === undefined ? DEFAULT_WAVE_ID : options.wave;
  if (typeof waveId !== 'string' || !waveId.trim()) {
    throw new Error(`INVALID_WAVE_BUCKET: wave must be a non-empty bucketId string, got ${JSON.stringify(waveId)}`);
  }

  let exclusiveSelections = {};
  if (options.exclusiveSelections !== undefined) {
    if (!isPlainObject(options.exclusiveSelections)) {
      throw new Error('INVALID_EXCLUSIVE_SELECTION: exclusiveSelections must be a plain object mapping groupId -> unitId');
    }
    exclusiveSelections = { ...options.exclusiveSelections };
  }

  const { queueJson } = buildWave7SupportingQueue({ repoRoot });
  const preflight = preflightSupportingBatches({
    repoRoot,
    inputs: [...CANONICAL_14_BATCH_MANIFEST_PATHS],
    ...(options.authority !== undefined ? { authority: options.authority } : {}),
    ...(options.chartCache !== undefined ? { chartCache: options.chartCache } : {}),
    ...(options.reloadAuthority !== undefined ? { reloadAuthority: options.reloadAuthority } : {}),
  });

  const bucket = (queueJson.releaseWaveBuckets ?? []).find((b) => b.bucketId === waveId);
  if (!bucket) {
    const validIds = (queueJson.releaseWaveBuckets ?? []).map((b) => b.bucketId).join(', ');
    throw new Error(`INVALID_WAVE_BUCKET: unknown wave "${waveId}". Valid buckets: ${validIds}`);
  }

  const rawByUnitId = loadRawCandidatesByUnitId(repoRoot);
  const preflightByUnitId = new Map(preflight.candidates.map((c) => [c.unitId, c]));
  const regV3ByUnitId = new Map((queueJson.registeredV3SupportingUnits ?? []).map((u) => [u.unitId, u]));

  const waveQueueCandidates = (queueJson.preparedCandidates ?? [])
    .filter((c) => c.phaseABucket === waveId)
    .sort((a, b) => cmpStr(a.unitId, b.unitId));
  const waveQueueByUnitId = new Map(waveQueueCandidates.map((c) => [c.unitId, c]));

  // Group mutual-exclusion groups inside this wave (and globally across all 105 candidates for context)
  const allByGroup = new Map();
  for (const preCand of preflight.candidates) {
    const g = preCand.mutualExclusionGroup;
    if (typeof g === 'string' && g.trim()) {
      if (!allByGroup.has(g)) allByGroup.set(g, []);
      allByGroup.get(g).push(preCand.unitId);
    }
  }

  const waveByGroup = new Map();
  for (const qCand of waveQueueCandidates) {
    const preCand = preflightByUnitId.get(qCand.unitId);
    const g = preCand?.mutualExclusionGroup;
    if (typeof g === 'string' && g.trim()) {
      if (!waveByGroup.has(g)) waveByGroup.set(g, []);
      waveByGroup.get(g).push(preCand);
    }
  }

  // Validate caller-supplied exclusiveSelections strictly against this wave & its groups
  const normalizedSelections = {};
  for (const groupId of Object.keys(exclusiveSelections).sort(cmpStr)) {
    const unitId = exclusiveSelections[groupId];
    if (typeof unitId !== 'string' || !unitId.trim()) {
      throw new Error(`INVALID_EXCLUSIVE_SELECTION:${groupId}=${String(unitId)}`);
    }
    const members = waveByGroup.get(groupId);
    if (!members || !members.some((m) => m.unitId === unitId)) {
      throw new Error(`INVALID_EXCLUSIVE_SELECTION:${groupId}=${unitId}`);
    }
    normalizedSelections[groupId] = unitId;
  }

  // Evaluate mutual-exclusion groups in the wave; require explicit resolution for multi-member groups
  const excludedUnitIdSet = new Set();
  const excludedMutualExclusionAlternatives = [];
  const unresolvedMutualExclusionGroups = [];
  const mutualExclusionGroups = [];

  for (const [groupId, members] of [...waveByGroup.entries()].sort((a, b) => cmpStr(a[0], b[0]))) {
    const sortedMembers = [...members].sort((a, b) => cmpStr(a.unitId, b.unitId));
    const waveMemberUnitIds = sortedMembers.map((m) => m.unitId);
    const allPreparedMemberUnitIds = [...(allByGroup.get(groupId) ?? [])].sort(cmpStr);
    const selectedUnitId = Object.hasOwn(normalizedSelections, groupId) ? normalizedSelections[groupId] : null;
    const isMultiMember = sortedMembers.length > 1;
    const resolved = !isMultiMember || selectedUnitId !== null;

    const excludedIds = [];
    if (selectedUnitId !== null) {
      for (const m of sortedMembers) {
        if (m.unitId !== selectedUnitId) {
          excludedUnitIdSet.add(m.unitId);
          excludedIds.push(m.unitId);
          excludedMutualExclusionAlternatives.push({
            unitId: m.unitId,
            cell: m.cell,
            mutualExclusionGroup: groupId,
            selectedAlternativeUnitId: selectedUnitId,
            reason: 'EXCLUDED_BY_MUTUAL_EXCLUSION_SELECTION',
          });
        }
      }
    } else if (isMultiMember) {
      unresolvedMutualExclusionGroups.push(groupId);
    }

    mutualExclusionGroups.push({
      groupId,
      cell: sortedMembers[0].cell,
      waveMemberUnitIds,
      allPreparedMemberUnitIds,
      multiMemberInWave: isMultiMember,
      resolved,
      selectedUnitId: selectedUnitId ?? (sortedMembers.length === 1 ? sortedMembers[0].unitId : null),
      excludedUnitIds: excludedIds,
    });
  }

  excludedMutualExclusionAlternatives.sort((a, b) => cmpStr(a.unitId, b.unitId));

  const activeQueueCandidates = waveQueueCandidates.filter((c) => !excludedUnitIdSet.has(c.unitId));
  const activeUnitIdSet = new Set(activeQueueCandidates.map((c) => c.unitId));

  // Preflight errors touching active candidates or global batch errors
  const preflightErrors = preflight.errors
    .filter((e) => e.unitId === null || activeUnitIdSet.has(e.unitId))
    .map((e) => ({
      code: e.code,
      unitId: e.unitId,
      inputPath: e.inputPath,
      detail: e.detail,
    }));

  // Conflicts inside active wave, supersessions, and cross-wave informational conflicts
  const activeConflicts = [];
  const crossWaveConflicts = [];
  const supersessionMap = new Map();

  for (const group of mutualExclusionGroups) {
    if (!group.resolved) {
      activeConflicts.push({
        code: 'MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT',
        cell: group.cell,
        mutualExclusionGroup: group.groupId,
        unitIds: [...group.waveMemberUnitIds],
        detail: `Multiple candidates in mutualExclusionGroup "${group.groupId}" inside ${waveId}: ${group.waveMemberUnitIds.join(', ')}`,
      });
    }
  }

  for (const c of preflight.conflicts) {
    if (c.code === 'MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT') {
      // Handled per-wave above; record out-of-wave / resolved group peers as informational
      const outOfWavePeers = c.unitIds.filter((u) => !activeUnitIdSet.has(u));
      if (outOfWavePeers.length > 0 && c.unitIds.some((u) => activeUnitIdSet.has(u))) {
        crossWaveConflicts.push({
          code: c.code,
          cell: c.cell,
          unitIds: [...c.unitIds],
          activeInWaveUnitIds: c.unitIds.filter((u) => activeUnitIdSet.has(u)),
          outsideActiveWaveUnitIds: outOfWavePeers,
          detail: c.detail,
        });
      }
      continue;
    }

    if (c.code === 'NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT') {
      const bothInActive = c.unitIds.every((u) => activeUnitIdSet.has(u));
      if (bothInActive) {
        activeConflicts.push({
          code: c.code,
          cell: c.cell,
          unitIds: [...c.unitIds],
          detail: c.detail,
        });
      } else if (c.unitIds.some((u) => activeUnitIdSet.has(u))) {
        crossWaveConflicts.push({
          code: c.code,
          cell: c.cell,
          unitIds: [...c.unitIds],
          activeInWaveUnitIds: c.unitIds.filter((u) => activeUnitIdSet.has(u)),
          outsideActiveWaveUnitIds: c.unitIds.filter((u) => !activeUnitIdSet.has(u)),
          detail: c.detail,
        });
      }
      continue;
    }

    if (c.code === 'V3_REGISTERED_WITHHELD_CELL_OVERLAP') {
      const activeUid = c.unitIds.find((u) => activeUnitIdSet.has(u));
      const v3Uid = c.unitIds.find((u) => !activeUnitIdSet.has(u) && regV3ByUnitId.has(u));
      if (activeUid && v3Uid) {
        const activePre = preflightByUnitId.get(activeUid);
        const regV3 = regV3ByUnitId.get(v3Uid);
        if (activePre?.supersedes === v3Uid && regV3?.publication !== 'released') {
          if (!supersessionMap.has(v3Uid)) {
            supersessionMap.set(v3Uid, {
              supersededUnitId: regV3.unitId,
              supersededCandidateId: regV3.candidateId,
              cell: regV3.cellKey,
              v3Publication: regV3.publication,
              v3RegistrationState: 'REGISTERED_WITHHELD',
              holdDisposition: 'HOLD_DO_NOT_SUBMIT',
              statusNote: regV3.statusNote,
              mutualExclusionGroup: activePre.mutualExclusionGroup ?? null,
              supersededByUnitIds: [],
            });
          }
          supersessionMap.get(v3Uid).supersededByUnitIds.push(activeUid);
        } else {
          activeConflicts.push({
            code: c.code,
            cell: c.cell,
            unitIds: [...c.unitIds],
            detail: c.detail,
          });
        }
      }
      continue;
    }

    if (c.unitIds.some((u) => activeUnitIdSet.has(u))) {
      activeConflicts.push({
        code: c.code,
        cell: c.cell,
        unitIds: [...c.unitIds],
        detail: c.detail,
      });
    }
  }

  const v3Supersessions = [...supersessionMap.values()]
    .map((entry) => ({
      ...entry,
      supersededByUnitIds: [...entry.supersededByUnitIds].sort(cmpStr),
    }))
    .sort((a, b) => cmpStr(a.supersededUnitId, b.supersededUnitId));

  activeConflicts.sort(
    (a, b) => cmpStr(a.code, b.code) || cmpStr(a.cell, b.cell) || cmpStr(a.unitIds.join(','), b.unitIds.join(',')),
  );
  crossWaveConflicts.sort(
    (a, b) => cmpStr(a.code, b.code) || cmpStr(a.cell, b.cell) || cmpStr(a.unitIds.join(','), b.unitIds.join(',')),
  );

  // Per-candidate DTO validation, gating inspection, and required decisions
  const dtoErrors = [];
  const locatorGatedUnitIds = [];
  const extraUnresolvedOperandUnitIds = [];
  const extraRegistrationBlockerUnitIds = [];
  const selectedCandidates = [];
  const requiredDecisionSet = new Set();
  const requiredContractSet = new Set();

  for (const qCand of activeQueueCandidates) {
    const preCand = preflightByUnitId.get(qCand.unitId);
    const rawCand = rawByUnitId.get(qCand.unitId);
    if (!preCand || !rawCand) {
      throw new Error(`INTERNAL_PLANNER_ERROR: missing candidate metadata for ${qCand.unitId}`);
    }

    for (const d of preCand.effectiveRequiredDecisions) {
      requiredDecisionSet.add(d);
      requiredContractSet.add(d.split('#')[0]);
    }

    const dtoCheck = validateCandidateDto(rawCand, preCand);
    if (!dtoCheck.ok) {
      dtoErrors.push(dtoCheck.error);
    }

    const candWaveBlockers = [];
    if (qCand.locatorOrPlateGated) {
      locatorGatedUnitIds.push(qCand.unitId);
      candWaveBlockers.push('LOCATOR_OR_PLATE_GATED');
    }
    if (preCand.hasUnresolvedLeaf || preCand.extraBlockedOperands.length > 0) {
      extraUnresolvedOperandUnitIds.push(qCand.unitId);
      candWaveBlockers.push('EXTRA_UNRESOLVED_OPERANDS');
    }
    if (preCand.extraRegistrationBlockers.length > 0 || (preCand.nestedRegistrationBlockers?.length ?? 0) > 0) {
      extraRegistrationBlockerUnitIds.push(qCand.unitId);
      candWaveBlockers.push('EXTRA_REGISTRATION_BLOCKERS');
    }

    selectedCandidates.push({
      unitId: preCand.unitId,
      candidateToken: preCand.candidateToken,
      batchId: qCand.batchId,
      starId: preCand.starId,
      palace: preCand.palace,
      cell: preCand.cell,
      cohostStarIds: dtoCheck.cohostStarIds,
      polarity: dtoCheck.polarity,
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      sourceAuthentication: preCand.sourceAuthentication,
      rights: preCand.rights,
      mutualExclusionGroup: preCand.mutualExclusionGroup,
      supersedes: preCand.supersedes,
      overlapDisposition: qCand.overlapDisposition,
      locatorOrPlateGated: qCand.locatorOrPlateGated,
      hasUnresolvedLeaf: preCand.hasUnresolvedLeaf,
      extraBlockedOperands: [...preCand.extraBlockedOperands],
      extraRegistrationBlockers: [...preCand.extraRegistrationBlockers],
      requiredDecisions: [...preCand.effectiveRequiredDecisions],
      missingDecisions: [...preCand.missingDecisions],
      authorityUnlocked: preCand.authorityUnlocked,
      candidateDigestSha256: preCand.candidateDigestSha256,
      editorialDigestSha256: preCand.editorialDigestSha256,
      p2UnitDigestSha256: preCand.p2UnitDigestSha256,
      dtoPublicHygieneOk: dtoCheck.ok,
      blockers: candWaveBlockers,
    });
  }

  locatorGatedUnitIds.sort(cmpStr);
  extraUnresolvedOperandUnitIds.sort(cmpStr);
  extraRegistrationBlockerUnitIds.sort(cmpStr);

  const blockers = [];
  for (const groupId of [...unresolvedMutualExclusionGroups].sort(cmpStr)) {
    blockers.push(`UNRESOLVED_MUTUAL_EXCLUSION_GROUP:${groupId}`);
  }
  if (locatorGatedUnitIds.length > 0) {
    blockers.push('LOCATOR_OR_PLATE_GATED');
  }
  if (extraUnresolvedOperandUnitIds.length > 0) {
    blockers.push('EXTRA_UNRESOLVED_OPERANDS');
  }
  if (extraRegistrationBlockerUnitIds.length > 0) {
    blockers.push('EXTRA_REGISTRATION_BLOCKERS');
  }
  blockers.sort(cmpStr);

  const requiredDecisions = [...requiredDecisionSet].sort(cmpStr);
  const requiredContracts = [...requiredContractSet].sort(cmpStr);
  const missingDecisions = requiredDecisions.filter((d) => !auth.liveActive.has(d));

  const hasGenuineLiveAuthority =
    auth.summary.authorityAvailable === true
    && auth.summary.adopted === true
    && auth.summary.simulated === false
    && (auth.summary.mode === AUTHORITY_MODES.OWNER || auth.summary.mode === COMBINED_AUTHORITY_MODE);
  const allRequiredDecisionsActive =
    hasGenuineLiveAuthority
    && requiredDecisions.length > 0
    && missingDecisions.length === 0;

  const activationAuthorized =
    allRequiredDecisionsActive
    && blockers.length === 0
    && preflightErrors.length === 0
    && activeConflicts.length === 0
    && dtoErrors.length === 0;

  let activationStatus = 'BLOCKED_AWAITING_OWNER_ADOPTION';
  if (activationAuthorized) {
    activationStatus = 'AUTHORIZED_READY_FOR_WITHHELD_REGISTRATION_AND_GEMINI_REVIEW';
  } else if (preflightErrors.length > 0 || dtoErrors.length > 0) {
    activationStatus = 'BLOCKED_VALIDATION_OR_DTO_ERRORS';
  } else if (unresolvedMutualExclusionGroups.length > 0) {
    activationStatus = 'BLOCKED_UNRESOLVED_MUTUAL_EXCLUSION';
  } else if (activeConflicts.length > 0) {
    activationStatus = 'BLOCKED_ACTIVE_CONFLICTS';
  } else if (!allRequiredDecisionsActive) {
    activationStatus = 'BLOCKED_AWAITING_OWNER_ADOPTION';
  } else if (blockers.includes('LOCATOR_OR_PLATE_GATED')) {
    activationStatus = 'BLOCKED_LOCATOR_OR_PLATE_GATED';
  } else if (blockers.includes('EXTRA_UNRESOLVED_OPERANDS')) {
    activationStatus = 'BLOCKED_EXTRA_UNRESOLVED_OPERANDS';
  } else {
    activationStatus = 'BLOCKED_BY_WAVE_BLOCKERS';
  }

  const releasedCellsSet = new Set(queueJson.v3ReleaseBaseline.releasedSupportingCells ?? []);
  const selectedCellSet = new Set(selectedCandidates.map((c) => c.cell));
  const netNewCells = [...selectedCellSet].filter((cell) => !releasedCellsSet.has(cell)).sort(cmpStr);

  const startingCells = queueJson.v3ReleaseBaseline.supportingReleasedCells;
  const totalInventoryCells = queueJson.v3ReleaseBaseline.supportingTotalInventoryCells;
  const projectedCells = startingCells + netNewCells.length;

  const hasPlanFailures =
    unresolvedMutualExclusionGroups.length > 0
    || preflightErrors.length > 0
    || dtoErrors.length > 0
    || activeConflicts.length > 0;

  const postAdoptionChecklist = buildPostAdoptionChecklist({
    waveId,
    requiredContracts,
    requiredDecisions,
    missingDecisions,
    selectedCandidates,
    hasPlanErrors: hasPlanFailures,
    activationAuthorized,
  });

  const payload = {
    schema: ACTIVATION_PLAN_SCHEMA,
    inert: true,
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    activationAuthorized,
    activationStatus,
    planClean: !hasPlanFailures,
    wave: {
      bucketId: bucket.bucketId,
      title: bucket.title,
      sourceSa14WaveId: bucket.sourceSa14WaveId,
      subsetMask: bucket.subsetMask,
      batches: bucket.batches,
      requiredContracts,
      requiredDecisions,
      missingDecisions,
    },
    authority: auth.summary,
    v3ReleaseBaseline: {
      v3ReleasePath: queueJson.v3ReleaseBaseline.v3ReleasePath,
      v3ReleaseLfSha256: queueJson.v3ReleaseBaseline.v3ReleaseLfSha256,
      supportingUnitsTotal: queueJson.v3ReleaseBaseline.supportingUnitsTotal,
      supportingUnitsReleased: queueJson.v3ReleaseBaseline.supportingUnitsReleased,
      supportingUnitsWithheld: queueJson.v3ReleaseBaseline.supportingUnitsWithheld,
      supportingReleasedCells: startingCells,
      supportingTotalInventoryCells: totalInventoryCells,
    },
    exclusiveSelections: normalizedSelections,
    mutualExclusionGroups,
    excludedMutualExclusionAlternatives,
    v3Supersessions,
    summary: {
      waveBucketCohortCount: waveQueueCandidates.length,
      selectedUnitCount: selectedCandidates.length,
      excludedAlternativeCount: excludedMutualExclusionAlternatives.length,
      distinctCellCount: selectedCellSet.size,
      netNewCellCount: netNewCells.length,
      startingSupportingReleasedCells: startingCells,
      projectedSupportingReleasedCells: projectedCells,
      projectedCoverageRatio: `${projectedCells}/${totalInventoryCells}`,
      dtoValidatedCount: selectedCandidates.length,
      dtoPassedCount: selectedCandidates.filter((c) => c.dtoPublicHygieneOk).length,
      dtoErrorCount: dtoErrors.length,
      preflightErrorCount: preflightErrors.length,
      activeConflictCount: activeConflicts.length,
      blockerCount: blockers.length,
    },
    netNewCells,
    blockers,
    locatorGatedUnitIds,
    extraUnresolvedOperandUnitIds,
    extraRegistrationBlockerUnitIds,
    preflightErrors,
    activeConflicts,
    crossWaveConflicts,
    dtoErrors,
    selectedCandidates,
    postAdoptionChecklist,
  };

  const planSha256 = sha256Lf(canonicalJson(payload));
  return deepFreeze({
    ...payload,
    planSha256,
  });
}

export function parseActivationPlanCliArgs(argv = []) {
  let wave = DEFAULT_WAVE_ID;
  const exclusiveSelections = {};
  let json = false;
  let requireAuthorized = false;

  const assignSelection = (rawPair) => {
    const eqIdx = rawPair.indexOf('=');
    if (eqIdx <= 0 || eqIdx === rawPair.length - 1) {
      throw new Error(`CLI_USAGE_ERROR: --select-exclusive must be formatted as <groupId>=<unitId>, got "${rawPair}"`);
    }
    const groupId = rawPair.slice(0, eqIdx).trim();
    const unitId = rawPair.slice(eqIdx + 1).trim();
    if (!groupId || !unitId) {
      throw new Error(`CLI_USAGE_ERROR: --select-exclusive requires non-empty <groupId>=<unitId>, got "${rawPair}"`);
    }
    if (Object.hasOwn(exclusiveSelections, groupId) && exclusiveSelections[groupId] !== unitId) {
      throw new Error(`INVALID_EXCLUSIVE_SELECTION:${groupId}=${unitId}`);
    }
    exclusiveSelections[groupId] = unitId;
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (FORBIDDEN_CLI_FLAG_RE.test(arg)) {
      throw new Error(`FORGED_OR_INVALID_AUTHORITY_REJECTED: forbidden CLI flag "${arg}"`);
    }
    if (arg === '--json') {
      json = true;
    } else if (arg === '--require-authorized') {
      requireAuthorized = true;
    } else if (arg === '--wave') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error('CLI_USAGE_ERROR: --wave requires a wave bucket id');
      }
      wave = next;
      i += 1;
    } else if (arg.startsWith('--wave=')) {
      const val = arg.slice('--wave='.length);
      if (!val) throw new Error('CLI_USAGE_ERROR: --wave= requires a non-empty wave bucket id');
      wave = val;
    } else if (arg === '--select-exclusive') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error('CLI_USAGE_ERROR: --select-exclusive requires <groupId>=<unitId>');
      }
      assignSelection(next);
      i += 1;
    } else if (arg.startsWith('--select-exclusive=')) {
      const val = arg.slice('--select-exclusive='.length);
      if (!val) throw new Error('CLI_USAGE_ERROR: --select-exclusive= requires <groupId>=<unitId>');
      assignSelection(val);
    } else {
      throw new Error(
        `CLI_USAGE_ERROR: unknown argument "${arg}". Usage: node scripts/release/plan-wave7-supporting-activation.mjs [--wave <bucketId>] [--select-exclusive <groupId>=<unitId>] [--json] [--require-authorized]`,
      );
    }
  }

  return Object.freeze({
    wave,
    exclusiveSelections: Object.freeze({ ...exclusiveSelections }),
    json,
    requireAuthorized,
  });
}

export function runActivationPlanCli(
  argv = process.argv.slice(2),
  { repoRoot = DEFAULT_REPO_ROOT, stdout = process.stdout, stderr = process.stderr } = {},
) {
  let parsed;
  try {
    parsed = parseActivationPlanCliArgs(argv);
  } catch (err) {
    stderr.write(`${err.message}\n`);
    return 1;
  }

  let plan;
  try {
    plan = planWave7SupportingActivation({
      repoRoot,
      wave: parsed.wave,
      exclusiveSelections: parsed.exclusiveSelections,
    });
  } catch (err) {
    stderr.write(`${err.message}\n`);
    return 1;
  }

  if (parsed.json) {
    stdout.write(`${JSON.stringify(plan, null, 2)}\n`);
  } else {
    const lines = [
      `schema: ${plan.schema}`,
      `wave: ${plan.wave.bucketId} (${plan.wave.title})`,
      `selectedUnits: ${plan.summary.selectedUnitCount} (excludedAlternatives=${plan.summary.excludedAlternativeCount}, distinctCells=${plan.summary.distinctCellCount}, netNewCells=${plan.summary.netNewCellCount})`,
      `projectedCoverage: ${plan.summary.startingSupportingReleasedCells} -> ${plan.summary.projectedCoverageRatio}`,
      `dtoHygiene: ${plan.summary.dtoPassedCount}/${plan.summary.dtoValidatedCount} passed (dtoErrors=${plan.summary.dtoErrorCount})`,
      `preflightErrors: ${plan.summary.preflightErrorCount} | activeConflicts: ${plan.summary.activeConflictCount}`,
      `blockers: ${plan.blockers.length > 0 ? plan.blockers.join(', ') : 'NONE'}`,
      `supersessions: ${plan.v3Supersessions.length > 0 ? plan.v3Supersessions.map((s) => `${s.supersededUnitId} [${s.v3RegistrationState}/${s.holdDisposition}] -> ${s.supersededByUnitIds.join(',')}`).join('; ') : 'NONE'}`,
      `authorityMode: ${plan.authority.mode} (activeSupporting=${plan.authority.activeSupportingDecisions.length}, missing=${plan.wave.missingDecisions.length})`,
      `activationAuthorized: ${plan.activationAuthorized} (${plan.activationStatus})`,
      `publication: ${plan.publication} (registeredInV3Release=${plan.registeredInV3Release}, interpretationAllowed=${plan.interpretationAllowed})`,
      `planSha256: ${plan.planSha256}`,
    ];
    stdout.write(`${lines.join('\n')}\n`);
  }

  if (!plan.planClean) {
    const failureReasons = [
      ...plan.blockers.filter((b) => b.startsWith('UNRESOLVED_MUTUAL_EXCLUSION_GROUP:')),
      ...plan.preflightErrors.map((e) => `PREFLIGHT_ERROR:${e.code}`),
      ...plan.dtoErrors.map((e) => `DTO_ERROR:${e.code}:${e.unitId}`),
      ...plan.activeConflicts.map((c) => `ACTIVE_CONFLICT:${c.code}:${c.cell}`),
    ];
    if (failureReasons.length > 0) {
      stderr.write(`ACTIVATION_PLAN_BLOCKED: ${failureReasons.join('; ')}\n`);
    }
    return 1;
  }

  if (parsed.requireAuthorized && !plan.activationAuthorized) {
    return 2;
  }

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
  process.exitCode = runActivationPlanCli(process.argv.slice(2));
}
