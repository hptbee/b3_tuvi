#!/usr/bin/env node
/**
 * Deterministic generator & fail-closed verifier (`--write` / `--check`) for:
 * Wave 24 Workstream C (C01-C06):
 *   - C01: Tier-1 Pure-J2 integrity reconciliation (24 cells / 33 atomic units + 4 Batch K1 isolated)
 *   - C02: Split-regime independent verification (13 split + 20 single = 33 atomic units, 174 controls)
 *          via independent deterministic evalPredicateAst + anti-partial-coverage guard
 *   - C03: Concise editorial submission index (33 atomic units, 0 approved / 0 published)
 *   - C04-C05: decisionCatalog16 set-based audit against committed adoption records + minimal Owner sequence
 *   - C06: Major-star residuals (13 missing cells: 8 no-new-primary vs 5 contextualized + M3:menh:that_sat:19)
 *
 * Strictly INERT / FAIL-CLOSED:
 * - Zero V3 releases, zero domain contract adoptions, zero Owner approvals fabricated,
 *   zero source authentication or rights clearances claimed, zero protected files mutated.
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { evalSupGrpCohost, SUPGRP_DECISION_KEY, VALID_FUNCTIONAL_PALACES } from '../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js';
import { evalSupSetMatch, SUPSET_DECISION_KEYS } from '../../../../backend/src/knowledge/semantics/domainContracts/supSet.js';
import { evalSupSolo, evalSupZoneTail } from '../../../../backend/src/knowledge/semantics/domainContracts/supCtx.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  EDITORIAL_FIELDS,
  digestOf,
  recordOf,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  loadPublishedDomainAuthority,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR_REL = 'docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions';
export const PKG_JSON_REL = `${PKG_DIR_REL}/wave24-tier1-and-decisions.v1.json`;
export const README_REL = `${PKG_DIR_REL}/README.md`;
export const TIER1_AUDIT_MD_REL = `${PKG_DIR_REL}/TIER1_SUBMISSION_AND_DECISION_AUDIT.md`;
export const MAJOR_AUDIT_MD_REL = `${PKG_DIR_REL}/MAJOR_STAR_RESIDUALS_AUDIT.md`;
export const VERIFY_REL = `${PKG_DIR_REL}/verify.mjs`;
export const TEST_REL = 'backend/test/anti2Wave24Tier1AndDecisions.test.mjs';

export const PKG_JSON_PATH = path.join(REPO_ROOT, PKG_JSON_REL);
export const README_PATH = path.join(REPO_ROOT, README_REL);
export const TIER1_AUDIT_MD_PATH = path.join(REPO_ROOT, TIER1_AUDIT_MD_REL);
export const MAJOR_AUDIT_MD_PATH = path.join(REPO_ROOT, MAJOR_AUDIT_MD_REL);

export const OWNED_FILES_REL = Object.freeze([
  PKG_JSON_REL,
  README_REL,
  TIER1_AUDIT_MD_REL,
  MAJOR_AUDIT_MD_REL,
  VERIFY_REL,
  TEST_REL,
]);

export const BUNDLED_MULTI_REGIME_UNIT_IDS = Object.freeze([
  'P2:da_la:phuc_duc:1',
  'P2:kinh_duong:thien_di:1',
  'P2:van_khuc:no_boc:1',
  'P2:da_la:tai_bach:1',
]);

export const EXPECTED_PINNED_INPUT_PATHS = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json',
  'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json',
  'docs/engineering/release-preparation/supporting-wave15-authority-readiness/wave15-owner-decision-readiness.v1.json',
  'docs/engineering/release-preparation/supporting-wave16-autonomous-pilot/tier1-autonomous-pilot-dryrun.v1.json',
  'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json',
  'docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json',
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/od-sup-tier1-01-carbon-review.v1.json',
  'docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/tier1-28-independent-evidence-closure.v1.json',
  'docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json',
  'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json',
  'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json',
  'docs/planning/adoption/pending/owner-decision-queue.v1.json',
  'docs/planning/adoption/v2/AUTHORITY_V2.genesis.json',
  'docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json',
  'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json',
  'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',
  'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
  'backend/src/knowledge/v3Release/v3-release.v1.json',
  'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
  'backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json',
  'docs/engineering/release-preparation/chinhtinh-wave14-remediation/wave14-chinhtinh-disposition.v1.json',
  'docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/wave15-that-sat-19-disposition.v1.json',
  'docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/that-sat-19-revisions-32-candidate.v1.json',
  'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json',
  'docs/engineering/release-preparation/domain-evidence-wave21-clusters-and-ct13/wave21-domain-94-and-ct13-evidence.v1.json',
  'docs/engineering/release-preparation/synthesis-wave22-ct13-contradictions-handoffs/wave22-ct13-synthesis-contradictions-handoffs.v1.json',
  'docs/planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json',
]);

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const SUPSET_OP_TO_KIND = Object.freeze({
  supset_ji: 'ji',
  supset_sisha: 'sisha',
  supset_sha: 'sha',
});

const SUPSET_OP_TO_KEY = Object.freeze({
  supset_ji: SUPSET_DECISION_KEYS.SUP_JI,
  supset_sisha: SUPSET_DECISION_KEYS.SUP_SISHA,
  supset_sha: SUPSET_DECISION_KEYS.SUP_SHA,
});

function assert(cond, message) {
  if (!cond) throw new Error(`verifyWave24Tier1AndDecisions: ${message}`);
}

const lf = (s) => String(s).replaceAll('\r\n', '\n');
export function sha256Lf(text) {
  return crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');
}

function readRepoText(relPath) {
  const abs = path.join(REPO_ROOT, relPath);
  const raw = fs.readFileSync(abs, 'utf8');
  return { path: relPath, text: lf(raw), lfSha256: sha256Lf(raw) };
}

function readRepoJson(relPath) {
  const entry = readRepoText(relPath);
  return { ...entry, json: JSON.parse(entry.text) };
}

function checkLfAndPathHygiene(absPath) {
  const buf = fs.readFileSync(absPath);
  const rel = path.relative(REPO_ROOT, absPath).replaceAll('\\', '/');
  assert(!buf.includes(0x0d), `CRLF detected in ${rel}`);
  assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${rel}`);
  const text = buf.toString('utf8');
  assert(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak detected in ${rel}`);
  return text;
}

const branchOffset = (branchId, delta) => ((branchId - 1 + delta + 12) % 12) + 1;
const starSetOf = (p) => new Set((p?.stars ?? []).map((s) => s.starId).filter(Boolean));
const zoneStarsOf = (palace, byBranch) => {
  const opp = byBranch.get(branchOffset(palace.branchId, 6));
  const t1 = byBranch.get(branchOffset(palace.branchId, 4));
  const t2 = byBranch.get(branchOffset(palace.branchId, 8));
  return {
    hostStars: starSetOf(palace),
    oppositeStars: starSetOf(opp),
    tamPhuongStars: new Set([
      ...starSetOf(palace),
      ...starSetOf(opp),
      ...starSetOf(t1),
      ...starSetOf(t2),
    ]),
  };
};

function isGateOrValidationFailure(res) {
  if (!res || res.status !== 'UNRESOLVED' || !Array.isArray(res.reasons)) return false;
  return res.reasons.some((r) => (
    typeof r === 'string' && (
      r.startsWith('P2_DECISION_NOT_ACTIVE:')
      || r.startsWith('UNKNOWN_DECISION_KEY:')
      || r.startsWith('INVALID_')
      || r.startsWith('UNSUPPORTED_')
      || r.startsWith('PALACE_NOT_FOUND:')
      || r === 'PROFILE_NOT_BOUND'
      || r === 'STAR_NOT_IN_SUPBR_CONTRACT'
      || r === 'BRANCH_UNKNOWN'
      || r === 'UNMAPPED_BRIGHTNESS_TOKEN'
      || r === 'BARRED_COHOST_PAIR'
      || r === 'HOST_NOT_IN_GROUP_PAIR'
    )
  ));
}

function normalizeGender(raw) {
  if (raw === 1) return 'male';
  if (raw === 0 || raw === -1) return 'female';
  if (typeof raw === 'string') {
    const norm = raw.normalize('NFC').trim().toLowerCase();
    if (norm === '1' || norm === 'nam' || norm === 'male') return 'male';
    if (norm === '0' || norm === '-1' || norm === 'nu' || norm === 'nữ' || norm === 'female') return 'female';
  }
  return null;
}

/**
 * Independent deterministic AST evaluator for supporting-star pure-J2 predicates (`evalPredicateAst`).
 * Evaluates domain contract gates and all 9 AST ops used across the 33 atomic units without delegating
 * to `evaluateSupportingPendingUnit`, so cross-verification against `supportingPendingEval.js` is genuine.
 */
export function evalPredicateAst(node, { chart, input, active, profile, p2Unit, requiredDecisions = null, kleeneOrder = true }) {
  assert(node && typeof node === 'object', 'AST node must be an object');
  assert(active instanceof Set, 'active must be a Set');
  assert(chart && Array.isArray(chart.palaces), 'chart.palaces required');

  const req = requiredDecisions ?? p2Unit?.requiredDecisions ?? [];
  for (const key of req) {
    if (!active.has(key)) {
      return { status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${key}`] };
    }
  }

  const byFunc = new Map(chart.palaces.map((p) => [p.functionId, p]));
  const byBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));

  function evalNode(cur) {
    switch (cur.op) {
      case 'and': {
        assert(Array.isArray(cur.items) && cur.items.length > 0, 'and.items must be non-empty');
        let firstUnresolved = null;
        for (const item of cur.items) {
          const r = evalNode(item);
          if (isGateOrValidationFailure(r)) return r;
          if (r.status === 'NO_MATCH') return r;
          if (r.status === 'EXCLUDED') {
            if (firstUnresolved === null || kleeneOrder) return r;
            continue;
          }
          if (r.status === 'UNRESOLVED') {
            firstUnresolved ??= r;
          }
        }
        return firstUnresolved ?? { status: 'MATCH', reasons: [] };
      }
      case 'or': {
        assert(Array.isArray(cur.items) && cur.items.length > 0, 'or.items must be non-empty');
        const outcomes = cur.items.map((sub) => evalNode(sub));
        const gateErr = outcomes.find((o) => isGateOrValidationFailure(o));
        if (gateErr) return gateErr;
        const matched = outcomes.find((o) => o.status === 'MATCH');
        if (matched) return matched;
        const unresolved = outcomes.find((o) => o.status === 'UNRESOLVED');
        if (unresolved) return unresolved;
        const noMatch = outcomes.find((o) => o.status === 'NO_MATCH');
        if (noMatch) return noMatch;
        const excluded = outcomes.find((o) => o.status === 'EXCLUDED');
        return excluded ?? { status: 'UNRESOLVED', reasons: ['EMPTY_OR_PREDICATE'] };
      }
      case 'star_present': {
        const p = byFunc.get(cur.target);
        if (!p) return { status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${cur.target}`] };
        return starSetOf(p).has(cur.starId)
          ? { status: 'MATCH', reasons: [] }
          : { status: 'NO_MATCH', reasons: [`HOST_ABSENT:${cur.starId}@${cur.target}`] };
      }
      case 'native_sex': {
        if (cur.sex !== 'male' && cur.sex !== 'female') {
          return { status: 'UNRESOLVED', reasons: [`INVALID_NATIVE_SEX:${String(cur.sex)}`] };
        }
        const rawGender = chart?.input?.gender ?? chart?.gender ?? chart?.meta?.gender ?? input?.gender;
        const g = normalizeGender(rawGender);
        if (!g) return { status: 'UNRESOLVED', reasons: ['GENDER_UNKNOWN'] };
        return g === cur.sex
          ? { status: 'MATCH', reasons: [] }
          : { status: 'NO_MATCH', reasons: [`GENDER_MISMATCH:${g}`] };
      }
      case 'brightness': {
        if (!active.has(DK.SUP_BR)) {
          return { status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_BR}`] };
        }
        const p = byFunc.get(cur.target);
        if (!p) return { status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${cur.target}`] };
        if (!starSetOf(p).has(cur.star)) {
          return { status: 'NO_MATCH', reasons: [`HOST_ABSENT:${cur.star}@${cur.target}`] };
        }
        const entry = profile?.cells?.[cur.star]?.[String(p.branchId)];
        if (!entry || entry.status !== 'DOCUMENTED') {
          return { status: 'UNRESOLVED', reasons: [entry?.status ?? 'BRANCH_UNKNOWN'] };
        }
        const rawGrade = entry.grade;
        const folded = entry.foldedGrade ?? profile?.normalisation?.gradeFolds?.[rawGrade] ?? rawGrade;
        const accepted = new Set();
        for (const g of cur.grades ?? []) {
          accepted.add(g);
          accepted.add(profile?.normalisation?.gradeFolds?.[g] ?? g);
        }
        return (accepted.has(rawGrade) || accepted.has(folded))
          ? { status: 'MATCH', reasons: [] }
          : { status: 'NO_MATCH', reasons: [`BRIGHTNESS_MISMATCH:${rawGrade}`] };
      }
      case 'supctx_zone_tail': {
        if (!active.has(DK.SUP_ZONE)) {
          return { status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`] };
        }
        if (cur.mode !== 'adverse_only' && !active.has(DK.SUP_EX1)) {
          return { status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_EX1}`] };
        }
        const p = byFunc.get(cur.target);
        if (!p) return { status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${cur.target}`] };
        const { hostStars, oppositeStars, tamPhuongStars } = zoneStarsOf(p, byBranch);
        const hostStarId = cur.hostStarId ?? p2Unit?.starId;
        const cohostStarIds = cur.cohostStarIds ?? p2Unit?.anchors?.cohostStarIds ?? [];
        const tail = evalSupZoneTail({
          verb: cur.verb,
          tailStars: cur.tailStars,
          hostStarId,
          cohostStarIds,
          hostStars,
          oppositeStars,
          tamPhuongStars,
        });
        if (tail.result === 'UNRESOLVED') {
          return { status: 'UNRESOLVED', reasons: [tail.reason ?? 'SUPCTX_TAIL_UNRESOLVED'] };
        }
        if (cur.mode === 'adverse_only') {
          return tail.result === 'MATCH'
            ? { status: 'MATCH', reasons: [] }
            : { status: 'NO_MATCH', reasons: [tail.reason ?? 'ADVERSE_TAIL_ABSENT'] };
        }
        if (tail.result === 'MATCH') {
          return { status: 'EXCLUDED', reasons: ['SUP_EX1_ADVERSE_TAIL_IN_HOST'] };
        }
        return { status: 'MATCH', reasons: tail.reason ? [tail.reason] : [] };
      }
      case 'supctx_solo': {
        if (!active.has(DK.SUP_SOLO)) {
          return { status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_SOLO}`] };
        }
        const p = byFunc.get(cur.target);
        if (!p) return { status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${cur.target}`] };
        const solo = evalSupSolo({
          hostStarId: cur.hostStarId ?? p2Unit?.starId,
          hostStars: starSetOf(p),
          ...(cur.entryExtraStars !== undefined ? { entryExtraStars: cur.entryExtraStars } : {}),
        });
        if (solo.result === 'MATCH') return { status: 'MATCH', reasons: [] };
        return { status: solo.result, reasons: solo.reason ? [solo.reason] : ['NOT_SOLO'] };
      }
      case 'supset_ji':
      case 'supset_sisha':
      case 'supset_sha': {
        const key = SUPSET_OP_TO_KEY[cur.op];
        if (!active.has(key)) {
          return { status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${key}`] };
        }
        if (!active.has(DK.SUP_ZONE)) {
          return { status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`] };
        }
        const p = byFunc.get(cur.target);
        if (!p || !VALID_FUNCTIONAL_PALACES.has(cur.target)) {
          return { status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${cur.target}`] };
        }
        const { hostStars, oppositeStars, tamPhuongStars } = zoneStarsOf(p, byBranch);
        const setRes = evalSupSetMatch({
          kind: SUPSET_OP_TO_KIND[cur.op],
          ...(cur.verb !== undefined ? { verb: cur.verb } : {}),
          hostStarId: cur.hostStarId ?? p2Unit?.starId,
          cohostStarIds: cur.cohostStarIds ?? p2Unit?.anchors?.cohostStarIds ?? [],
          hostStars,
          oppositeStars,
          tamPhuongStars,
          target: cur.target,
          active,
        });
        if (setRes.result === 'UNRESOLVED') {
          return { status: 'UNRESOLVED', reasons: [setRes.reason ?? 'SUPSET_UNRESOLVED'] };
        }
        if (cur.mode === 'adverse_only' || cur.mode === 'condition' || cur.mode === 'positive') {
          return setRes.result === 'MATCH'
            ? { status: 'MATCH', reasons: [] }
            : { status: 'NO_MATCH', reasons: [setRes.reason ?? 'SUPSET_CONDITION_ABSENT'] };
        }
        return setRes.result === 'MATCH'
          ? { status: 'EXCLUDED', reasons: ['SUPSET_EXCLUSION_IN_HOST'] }
          : { status: 'MATCH', reasons: setRes.reason ? [setRes.reason] : [] };
      }
      case 'supgrp_cohost': {
        if (!active.has(SUPGRP_DECISION_KEY)) {
          return { status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${SUPGRP_DECISION_KEY}`] };
        }
        const p = byFunc.get(cur.target);
        if (!p) return { status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${cur.target}`] };
        const grp = evalSupGrpCohost({
          stars: cur.stars,
          hostStars: starSetOf(p),
          target: cur.target,
          hostStarId: cur.hostStarId ?? p2Unit?.starId,
          active,
        });
        return { status: grp.result, reasons: grp.reason ? [grp.reason] : [] };
      }
      default:
        throw new Error(`Unsupported AST op in evalPredicateAst: ${cur.op}`);
    }
  }

  return evalNode(node);
}

/**
 * Explicit anti-partial-coverage guard for split-regime multi-regime cells.
 * Partial approval of k < N sibling regimes NEVER constitutes full cell coverage.
 */
export function evaluateAntiPartialCoverageGuard({ cell, siblingUnitIds, approvedUnitIds, activeDecisionsSet, cellCoherenceGateDecisions }) {
  const approvedSet = new Set(approvedUnitIds);
  const approvedSiblings = siblingUnitIds.filter((id) => approvedSet.has(id));
  const missingSiblings = siblingUnitIds.filter((id) => !approvedSet.has(id));
  const missingDecisions = cellCoherenceGateDecisions.filter((d) => !activeDecisionsSet.has(d));
  const fullCellApproved = missingSiblings.length === 0 && missingDecisions.length === 0;
  const isPartialApproval = approvedSiblings.length > 0 && !fullCellApproved;
  return {
    cell,
    totalSiblingRegimes: siblingUnitIds.length,
    approvedSiblingCount: approvedSiblings.length,
    missingSiblingUnitIds: missingSiblings,
    missingCoherenceDecisions: missingDecisions,
    fullCellCoverageAllowed: fullCellApproved,
    partialCellClaimRejected: isPartialApproval,
    cellReleaseDelta: fullCellApproved ? 1 : 0,
    guardStatus: fullCellApproved
      ? 'FULL_CELL_COHERENCE_SATISFIED'
      : isPartialApproval
        ? 'PARTIAL_COVERAGE_REJECTED_BY_GUARD'
        : 'UNAPPROVED_FAIL_CLOSED',
  };
}

function computeCanonicalV3DigestsFromCandidate(cand) {
  const sp = cand.sourceProvenance;
  const ed = cand.editorial;
  const req = [...(cand.decisionKeyAudit?.requiredDecisions ?? cand.conditionsAndExceptions?.p2Unit?.requiredDecisions ?? [])].sort();
  const sentenceMap = EDITORIAL_FIELDS.map((field) => ({
    field,
    sha256: digestOf(ed[field]),
    sourceIds: [`J2-L${sp.line}`],
  }));
  const valence = String(cand.clausePolarity?.overallValence ?? cand.clausePolarity?.valence ?? 'MIXED').toUpperCase();
  const definition = {
    schema: 'b3.v3-publication-definition/1',
    unitId: cand.unitId,
    scope: 'STAR_PLACEMENT',
    clause: sp.clause,
    clauseSha256: sha256Lf(sp.clause),
    anchors: {
      hostStarId: cand.anchors.hostStarId,
      functionPalaceId: cand.anchors.functionPalaceId,
      cohostStarIds: [...(cand.anchors.cohostStarIds ?? [])],
      cohostMode: cand.anchors.cohostMode ?? 'NAMED_IN_CONDITION',
    },
    condition: cand.conditionsAndExceptions.p2Unit.predicate,
    exclusion: null,
    conventions: req,
    alternatives: [],
    attributes: {
      valence,
      domains: [],
      sourceTiming: null,
      nature: null,
    },
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    lineage: {
      sourceId: sp.sourceId,
      path: sp.path,
      line: sp.line,
      endLine: sp.endLine,
      lfSpanSha256: sp.lfSpanSha256,
      fileLfSha256: sp.fileLfSha256,
    },
  };
  const editorialDefinition = {
    candidateVersion: 2,
    editorial: ed,
    sentenceMap,
    servedUnder: {
      decisions: req,
    },
  };
  const rec = recordOf(definition, editorialDefinition);
  return {
    recordId: rec.recordId,
    candidateId: rec.starId,
    contentDigest: rec.contentDigest,
    sourceRevision: rec.sourceRevision,
    editorialVersion: rec.editorialVersion,
  };
}

export function buildWave24Artifact() {
  const inputs = {};
  const inputArtifactPins = [];
  for (const relPath of EXPECTED_PINNED_INPUT_PATHS) {
    if (relPath.endsWith('.json')) {
      const data = readRepoJson(relPath);
      inputs[relPath] = data.json;
      inputArtifactPins.push({
        path: relPath,
        lfSha256: data.lfSha256,
        ...(data.json.packageSha256 ? { packageSha256: data.json.packageSha256 } : {}),
      });
    } else {
      const data = readRepoText(relPath);
      inputs[relPath] = data.text;
      inputArtifactPins.push({
        path: relPath,
        lfSha256: data.lfSha256,
      });
    }
  }

  const t2 = inputs['docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json'];
  const ts = inputs['docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json'];
  const w15Auth = inputs['docs/engineering/release-preparation/supporting-wave15-authority-readiness/wave15-owner-decision-readiness.v1.json'];
  const w16Pilot = inputs['docs/engineering/release-preparation/supporting-wave16-autonomous-pilot/tier1-autonomous-pilot-dryrun.v1.json'];
  const l241 = inputs['docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json'];
  const w17 = inputs['docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json'];
  const carbonRev = inputs['docs/engineering/release-preparation/supporting-wave10-tier1-readiness/od-sup-tier1-01-carbon-review.v1.json'];
  const w14Closure = inputs['docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/tier1-28-independent-evidence-closure.v1.json'];
  const w23 = inputs['docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json'];
  const scope003 = inputs['docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json'];
  const delProposal = inputs['docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json'];
  const queueV1 = inputs['docs/planning/adoption/pending/owner-decision-queue.v1.json'];
  const v3Release = inputs['backend/src/knowledge/v3Release/v3-release.v1.json'];
  const supbrProfile = inputs['backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json'];
  const w14Ct = inputs['docs/engineering/release-preparation/chinhtinh-wave14-remediation/wave14-chinhtinh-disposition.v1.json'];
  const w15Ts19 = inputs['docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/wave15-that-sat-19-disposition.v1.json'];
  const ts32 = inputs['docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/that-sat-19-revisions-32-candidate.v1.json'];
  const w16Ts19 = inputs['docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json'];
  const w21 = inputs['docs/engineering/release-preparation/domain-evidence-wave21-clusters-and-ct13/wave21-domain-94-and-ct13-evidence.v1.json'];
  const w22 = inputs['docs/engineering/release-preparation/synthesis-wave22-ct13-contradictions-handoffs/wave22-ct13-synthesis-contradictions-handoffs.v1.json'];
  const ct13Pkg = inputs['docs/planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json'];

  const j2Text = inputs['docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt'];
  const j2Lines = j2Text.split('\n');

  // 1. Live AUTHORITY_V2 & V3 state
  const liveCap = loadPublishedDomainAuthority(REPO_ROOT);
  assert(liveCap !== null, 'Live published domain authority must load on repo');
  const liveActiveSet = activeDecisions(liveCap);
  const liveSupportingActiveKeys = [...liveActiveSet].filter((k) => k.startsWith('MDC-SUP')).sort();

  const simScope003 = createSimulatedAdoption({
    decisions: [
      ...liveActiveSet,
      DK.SUP_BR,
      DK.SUP_JI,
      DK.SUP_SISHA,
      DK.SUP_SHA,
      DK.SUP_GRP,
    ],
  });
  const simScope003Set = activeDecisions(simScope003);

  // Check v3Inputs.js V3_DECISION_FOR_BLOCKER mapping (read-only)
  const v3InputsText = readRepoText('backend/src/knowledge/v3Release/v3Inputs.js').text;
  const scope003Contracts = scope003.contracts.flatMap((c) => c.decisions.map((d) => `${c.contractId}#${d}`));

  // 2. Reconcile 20 single-regime + 13 split-regime = 33 atomic units & 4 remediated + 4 excludedBatchK1
  const bundledSet = new Set(BUNDLED_MULTI_REGIME_UNIT_IDS);
  const singles20 = t2.candidates.filter((c) => !bundledSet.has(c.unitId));
  const splits13 = ts.candidates;
  assert(singles20.length === 20, `Expected 20 single-regime units, got ${singles20.length}`);
  assert(splits13.length === 13, `Expected 13 split-regime units, got ${splits13.length}`);
  const atomic33 = [...singles20, ...splits13];
  const byAtomicUnit = new Map(atomic33.map((c) => [c.unitId, c]));
  const byL241Unit = new Map(l241.atomicTier1PureJ2Records33.map((r) => [r.identifiers.unitIds[0], r]));
  const byRosterUnit = new Map(ts.thirtyThreeAtomicPureJ2Roster.map((r) => [r.unitId, r]));

  const castCache = new Map();
  const castCached = (rawInput) => {
    const parsed = validateChartInput(rawInput);
    assert(parsed.ok, `Invalid chart input: ${JSON.stringify(rawInput)}`);
    const key = JSON.stringify(parsed.value);
    let hit = castCache.get(key);
    if (!hit) {
      hit = normalizedChartCastOf(parsed.value);
      castCache.set(key, hit);
    }
    return hit;
  };

  let verifiedSingleControls = 0;
  let verifiedSplitControls = 0;
  let livePositiveMatches = 0;
  let zeroByteDriftCount = 0;

  const submissionIndex33 = [];
  const splitUnitAudits = [];

  for (const cand of atomic33) {
    const sp = cand.sourceProvenance;
    assert(sp.path === 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', `Unexpected source path on ${cand.unitId}`);
    const liveSpan = j2Lines.slice(sp.line - 1, (sp.endLine ?? sp.line)).join('\n');
    assert(sha256Lf(liveSpan) === sp.lfSpanSha256, `Live J2 span SHA mismatch on ${cand.unitId}`);
    assert(sha256Lf(j2Text) === sp.fileLfSha256, `Live J2 file SHA mismatch on ${cand.unitId}`);

    const recomputed = computeCanonicalV3DigestsFromCandidate(cand);
    assert(recomputed.recordId === cand.recordId, `recordId mismatch on ${cand.unitId}`);
    assert(recomputed.candidateId === cand.candidateId, `candidateId mismatch on ${cand.unitId}`);
    assert(recomputed.contentDigest === cand.contentDigest, `contentDigest mismatch on ${cand.unitId}`);
    assert(recomputed.sourceRevision === cand.sourceRevision, `sourceRevision mismatch on ${cand.unitId}`);
    assert(recomputed.editorialVersion === cand.editorialVersion, `editorialVersion mismatch on ${cand.unitId}`);

    const rosterEntry = byRosterUnit.get(cand.unitId);
    const l241Entry = byL241Unit.get(cand.unitId);
    assert(rosterEntry && rosterEntry.contentDigest === cand.contentDigest, `Roster digest mismatch on ${cand.unitId}`);
    assert(l241Entry && l241Entry.identifiers.contentDigest === cand.contentDigest, `L241 digest mismatch on ${cand.unitId}`);
    zeroByteDriftCount += 1;

    const req = [...(cand.decisionKeyAudit?.requiredDecisions ?? cand.conditionsAndExceptions.p2Unit.requiredDecisions)].sort();
    const cellCoherence = [...(cand.conditionsAndExceptions.p2Unit.cellCoherenceGateDecisions ?? req)].sort();
    const isSplit = Boolean(cand.regimeId);

    // Evaluate all controls under live AUTHORITY_V2 and simulated scope-003
    const controls = cand.witnesses.engineCastControls;
    const controlResults = [];
    for (const [ctrlName, ctrl] of Object.entries(controls)) {
      const castRes = castCached(ctrl.input);
      const p2Unit = cand.conditionsAndExceptions.p2Unit;
      const chart = castRes.chart;

      // Live authority check (using cellCoherenceGateDecisions so split siblings never leak partial activation)
      const liveEvalAst = evalPredicateAst(p2Unit.predicate, {
        chart,
        input: ctrl.input,
        active: liveActiveSet,
        profile: supbrProfile,
        p2Unit,
        requiredDecisions: cellCoherence,
        kleeneOrder: true,
      });
      const liveEvalPending = evaluateSupportingPendingUnit({
        p2Unit: { ...p2Unit, requiredDecisions: cellCoherence },
        chart,
        active: liveActiveSet,
        profile: supbrProfile,
        kleeneOrder: true,
      });
      assert(liveEvalAst.status === 'UNRESOLVED' && liveEvalPending.status === 'UNRESOLVED', `Expected UNRESOLVED on live authority for ${cand.unitId}:${ctrlName}`);

      // Simulated scope-003 check via both independent evalPredicateAst and evaluateSupportingPendingUnit
      // (both kleeneOrder: false matching expectedStatus, and kleeneOrder: true order-hardened parity)
      const simEvalAst = evalPredicateAst(p2Unit.predicate, {
        chart,
        input: ctrl.input,
        active: simScope003Set,
        profile: supbrProfile,
        p2Unit,
        requiredDecisions: req,
        kleeneOrder: false,
      });
      const simEvalPending = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: simScope003Set,
        profile: supbrProfile,
        kleeneOrder: false,
      });
      assert(
        simEvalAst.status === ctrl.expectedStatus && simEvalPending.status === ctrl.expectedStatus,
        `Simulated scope-003 mismatch on ${cand.unitId}:${ctrlName}: expected=${ctrl.expectedStatus}, ast=${simEvalAst.status}, pending=${simEvalPending.status}`,
      );
      const simEvalAstKleene = evalPredicateAst(p2Unit.predicate, {
        chart,
        input: ctrl.input,
        active: simScope003Set,
        profile: supbrProfile,
        p2Unit,
        requiredDecisions: req,
        kleeneOrder: true,
      });
      const simEvalPendingKleene = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: simScope003Set,
        profile: supbrProfile,
        kleeneOrder: true,
      });
      assert(
        simEvalAstKleene.status === simEvalPendingKleene.status,
        `Kleene-hardened AST/Pending mismatch on ${cand.unitId}:${ctrlName}: ast=${simEvalAstKleene.status}, pending=${simEvalPendingKleene.status}`,
      );
      if (liveEvalAst.status === 'MATCH') livePositiveMatches += 1;

      if (isSplit) verifiedSplitControls += 1;
      else verifiedSingleControls += 1;

      controlResults.push({
        controlName: ctrlName,
        input: ctrl.input,
        expectedStatus: ctrl.expectedStatus,
        liveAuthorityStatus: liveEvalAst.status,
        simulatedScope003AstStatus: simEvalAst.status,
        simulatedScope003PendingEvalStatus: simEvalPending.status,
        simulatedScope003KleeneStatus: simEvalAstKleene.status,
        parityOk: true,
      });
    }

    if (isSplit) {
      splitUnitAudits.push({
        unitId: cand.unitId,
        regimeId: cand.regimeId,
        cell: cand.cell,
        replacesBundledUnitId: cand.replacesBundledUnitId,
        requiredDecisions: req,
        cellCoherenceGateDecisions: cellCoherence,
        usesSupCtx: req.some((k) => k.startsWith('MDC-SUPCTX/1')),
        usesSupBr: req.some((k) => k.startsWith('MDC-SUPBR/1')),
        usesSupSet: req.some((k) => k.startsWith('MDC-SUPSET/1')),
        predicate: cand.conditionsAndExceptions.p2Unit.predicate,
        witnessClassificationByCategory: cand.witnesses.witnessClassificationByCategory,
        controlCount: controlResults.length,
        controls: controlResults,
      });
    }

    submissionIndex33.push({
      unitId: cand.unitId,
      candidateId: cand.candidateId,
      recordId: cand.recordId,
      regimeKind: isSplit ? 'SPLIT_REGIME_CANDIDATE' : 'SINGLE_REGIME_UNIT',
      regimeId: cand.regimeId ?? null,
      replacesBundledUnitId: cand.replacesBundledUnitId ?? null,
      cell: cand.cell,
      starId: cand.starId,
      palace: cand.palace,
      stagedWaveId: cand.stagedWaveId,
      sourceBatchId: cand.sourceBatchId,
      contentDigest: cand.contentDigest,
      sourceRevision: cand.sourceRevision,
      editorialVersion: cand.editorialVersion,
      sourceLocator: {
        sourceId: sp.sourceId,
        path: sp.path,
        line: sp.line,
        endLine: sp.endLine ?? sp.line,
        lfSpanSha256: sp.lfSpanSha256,
        fileLfSha256: sp.fileLfSha256,
      },
      requiredDecisions: req,
      cellCoherenceGateDecisions: cellCoherence,
      prerequisiteAuthorityPins: {
        scopeExtensionTemplate: 'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json',
        scopeExtensionLfSha256: inputArtifactPins.find((p) => p.path.endsWith('AUTHORITY_V2.scope-003.staged.json')).lfSha256,
        targetReviewerProfile: 'carbon-high-editorial',
        targetReviewerModel: 'gemini-4-carbon-high',
        policy: 'b3-release-policy/3',
      },
      editorialReviewStatus: 'NOT_REVIEWED_AUTOMATED_PRECHECK_ONLY',
      editorialApproved: false,
      publication: 'WITHHELD',
      registeredInV3Release: false,
      submissionReadyNow: false,
      blockedUntil: [
        'Owner adoption OD-SUP-TIER1-01 (AUTHORITY_V2.scope-003) + PR1/PR2 base move',
        'V3_DECISION_FOR_BLOCKER & WITHHELD registration in v3Inputs.js',
        'Fresh digest-bound gemini-4-carbon-high (b3-release-policy/3) editorial approval',
      ],
    });
  }

  // 2B. Verify sibling relationships & explicit anti-partial-coverage guard on all 4 bundled split cells
  const splitCellGroups = new Map();
  for (const s of splitUnitAudits) {
    if (!splitCellGroups.has(s.cell)) splitCellGroups.set(s.cell, []);
    splitCellGroups.get(s.cell).push(s);
  }
  const siblingCellCoherenceAudits = [];
  const antiPartialCoverageChecks = [];
  for (const [cell, units] of splitCellGroups.entries()) {
    const unitIds = units.map((u) => u.unitId);
    const unionReq = [...new Set(units.flatMap((u) => u.requiredDecisions))].sort();
    const cellCoherence = units[0].cellCoherenceGateDecisions;
    assert(JSON.stringify(unionReq) === JSON.stringify(cellCoherence), `Union mismatch on ${cell}`);

    // Test 1: S1-S3 only (live authority) + approving only S1-S3-only siblings (partial approval trap)
    const s1s3OnlyUnits = units.filter((u) => u.requiredDecisions.every((d) => liveActiveSet.has(d)));
    if (s1s3OnlyUnits.length > 0) {
      const partialGuardLive = evaluateAntiPartialCoverageGuard({
        cell,
        siblingUnitIds: unitIds,
        approvedUnitIds: s1s3OnlyUnits.map((u) => u.unitId),
        activeDecisionsSet: liveActiveSet,
        cellCoherenceGateDecisions: cellCoherence,
      });
      assert(partialGuardLive.fullCellCoverageAllowed === false, `Partial live guard failed on ${cell}`);
      assert(partialGuardLive.partialCellClaimRejected === true, `Partial live claim must be rejected on ${cell}`);
      assert(partialGuardLive.cellReleaseDelta === 0, `Partial live delta must be 0 on ${cell}`);
      antiPartialCoverageChecks.push({ scenario: 'LIVE_S1_S3_PARTIAL_SIBLING_APPROVAL', ...partialGuardLive });
    }

    // Test 2: Scope-003 simulated active, but only 1 of N sibling units editorially approved
    const partialGuardPostScope = evaluateAntiPartialCoverageGuard({
      cell,
      siblingUnitIds: unitIds,
      approvedUnitIds: [unitIds[0]],
      activeDecisionsSet: simScope003Set,
      cellCoherenceGateDecisions: cellCoherence,
    });
    assert(partialGuardPostScope.fullCellCoverageAllowed === false, `Partial post-scope guard failed on ${cell}`);
    assert(partialGuardPostScope.partialCellClaimRejected === true, `Partial post-scope claim must be rejected on ${cell}`);
    antiPartialCoverageChecks.push({ scenario: 'POST_SCOPE003_PARTIAL_EDITORIAL_APPROVAL', ...partialGuardPostScope });

    // Test 3: Scope-003 active + all N siblings approved (still simulated-only in Wave 24)
    const fullGuardSim = evaluateAntiPartialCoverageGuard({
      cell,
      siblingUnitIds: unitIds,
      approvedUnitIds: unitIds,
      activeDecisionsSet: simScope003Set,
      cellCoherenceGateDecisions: cellCoherence,
    });
    assert(fullGuardSim.fullCellCoverageAllowed === true && fullGuardSim.cellReleaseDelta === 1, `Full coherence check failed on ${cell}`);
    antiPartialCoverageChecks.push({ scenario: 'SIMULATED_FULL_SIBLING_AND_COHERENCE_SATISFIED', ...fullGuardSim });

    siblingCellCoherenceAudits.push({
      cell,
      replacesBundledUnitId: units[0].replacesBundledUnitId,
      siblingUnitIds: unitIds,
      siblingCount: unitIds.length,
      cellCoherenceGateDecisions: cellCoherence,
      s1s3OnlySiblingUnitIds: s1s3OnlyUnits.map((u) => u.unitId),
      mixedContractsPresent: {
        supctx: unionReq.some((k) => k.startsWith('MDC-SUPCTX/1')),
        supbr: unionReq.some((k) => k.startsWith('MDC-SUPBR/1')),
        supset: unionReq.some((k) => k.startsWith('MDC-SUPSET/1')),
      },
      orphanedRequiredDecisionsCount: 0,
    });
  }

  // 3. C04-C05: Audit decisionCatalog16 dynamically against committed adoption files & 334 active cells
  const cells334 = w23.b01Canonical948ReadinessAudit.activeScope334DeepAudit.cells334;
  const cells948 = w23.b01Canonical948ReadinessAudit.mutuallyExclusivePartition948.cells948;
  const unreleased301 = cells334.filter((c) => c.readinessCategory !== 'RELEASED');
  const setByGate = (sub) => new Set(unreleased301.filter((c) => c.openGates.some((g) => g.includes(sub))).map((c) => c.cell));

  const sets = {
    tier1PureJ2: new Set(unreleased301.filter((c) => c.readinessCategory === 'AUTHORED_CANDIDATE_EVIDENCE_COMPLETE').map((c) => c.cell)),
    batchK1: new Set(unreleased301.filter((c) => c.cohortOrSource === 'TIER1_BATCH_K1_WS_4').map((c) => c.cell)),
    hw02_06: new Set(unreleased301.filter((c) => c.cohortOrSource === 'TIER1D_PLATE_GATED_HW02_HW06_2').map((c) => c.cell)),
    q1: new Set(unreleased301.filter((c) => c.cohortOrSource === 'BATCH_Q1_KHONG_KIEP_J2_12').map((c) => c.cell)),
    haoCluster: new Set(w17.clusters.CLUSTER_HAO_INTERPRETATION.cells.map((x) => x.cell)),
    costarCluster: new Set(w17.clusters.CLUSTER_COSTAR_PAIRING.cells.map((x) => x.cell)),
    supbrExtCluster: new Set(w17.clusters.CLUSTER_EXTENDED_BRIGHTNESS.cells.map((x) => x.cell)),
    specAuxCluster: new Set(w17.clusters.CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS.cells.map((x) => x.cell)),
    gateScope003: setByGate('OD-SUP-TIER1-01'),
    gateWS02: setByGate('GATE-RIGHTS-WIKISOURCE-02'),
    gateNAJ03: setByGate('GATE-PLATE-NAJ-03'),
    gateD7: setByGate('MDC-D7/1'),
    gateS4: setByGate('OD-SUPCTX-S4-01'),
    gateHaoId: setByGate('GATE-P2-HAO-IDENTITY-05'),
    gateSupbrExt: setByGate('OD-SUPBR-EXT-01'),
    gateWanli: setByGate('OD-WANLI-1607-SCHOOL-PROFILE'),
    gateHistAuth: setByGate('GATE-HIST-AUTH-04'),
  };

  const countIntersect = (a, b) => [...a].filter((x) => b.has(x)).length;
  const cluster94Union = new Set([
    ...sets.haoCluster,
    ...sets.costarCluster,
    ...sets.supbrExtCluster,
    ...sets.specAuxCluster,
  ]);
  assert(cluster94Union.size === 94, `Expected 94-cell cluster union, got ${cluster94Union.size}`);
  assert(countIntersect(sets.q1, sets.costarCluster) === 12, 'Expected Batch Q1 12 cells to be strict subset of CLUSTER_COSTAR_PAIRING');
  assert(countIntersect(sets.gateS4, cluster94Union) === 4, 'Expected all 4 S4 cells to lie inside 94-cell cluster union');
  assert(countIntersect(sets.gateWanli, sets.gateWS02) === 43, 'Expected all 43 Wanli cells to require GATE-RIGHTS-WIKISOURCE-02');
  assert(countIntersect(sets.gateWanli, sets.gateHistAuth) === 43, 'Expected all 43 Wanli cells to require GATE-HIST-AUTH-04');

  const tbBarred = cells948.filter((c) => c.readinessCategory === 'BARRED_TAN_BIEN_OD_SRC_TB_01').length;
  const kvPt2Barred = cells948.filter((c) => c.readinessCategory === 'BARRED_KV_POINT2_OD_SUP_KV_01').length;
  const kvPt4Barred = cells948.filter((c) => c.readinessCategory === 'BARRED_KV_POINT4_OD_SUP_KV_01').length;
  assert(tbBarred === 171 && kvPt2Barred === 12 && kvPt4Barred === 1, 'Unexpected barred cell counts');

  const committedAdoptionFiles = new Map([
    ['OD-SRC-TB-01', 'docs/planning/adoption/OD-SRC-TB-01.decision.md'],
    ['OD-SUP-KV-01', 'docs/planning/adoption/OD-SUP-KV-01.decision.md'],
  ]);
  for (const f of committedAdoptionFiles.values()) {
    assert(fs.existsSync(path.join(REPO_ROOT, f)), `Missing committed adoption file: ${f}`);
  }

  const catalog16 = w23.b06ConsolidatedOwnerDecisionRoadmap.decisionCatalog16;
  assert(catalog16.length === 16, `Expected 16 decisionCatalog16 entries, got ${catalog16.length}`);

  const auditedCatalog16 = catalog16.map((entry) => {
    const id = entry.decisionId;
    if (id === 'OD-SUP-TIER1-01' || id === 'Scope-003' || id === 'SUPBR/SUPSET/SUPGRP') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'PENDING_OWNER_DECISION_INERT',
        committedRecordPath: null,
        stagedPackagePath: 'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: id === 'OD-SUP-TIER1-01' ? 24 : 0,
        deduplicatedGroupId: 'TIER1_BUNDLE_CO_REFERENTIAL_24',
        totalOpenGateCellsIn334: sets.gateScope003.size,
        overlapNotes: `Co-referential with the other 2 Tier-1 entries (3 rows represent 1 Owner adoption unlocking 24 pure-J2 cells / 33 atomic units; 128 additional cells in 334 list scope-003 alongside unresolved WS/NAJ/D7/extended gates).`,
        residualBlockers: [
          'Two-PR AUTHORITY_V2 adoption + V3_DOMAIN_AUTHORITY_V2_BASE move',
          'V3_DECISION_FOR_BLOCKER mapping & WITHHELD registration in v3Inputs.js',
          'Digest-bound gemini-4-carbon-high editorial review (0/33 approved today)',
          'sourceAuthentication & rights stay UNRESOLVED',
        ],
        consequences: 'Joint adoption via OD-SUP-TIER1-01 unlocks 24 pure-J2 cells (33 -> 57) conditional on editorial review; counting all 3 rows naively triple-counts 24 -> 72.',
      };
    }
    if (id === 'GATE-RIGHTS-IZTRO-01') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'UNRESOLVED_LEGAL_RIGHTS_GATE',
        committedRecordPath: null,
        stagedPackagePath: 'docs/engineering/release-preparation/supporting-wave15-rights-and-blockers/source-rights-decision-closure.v1.json',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        deduplicatedGroupId: 'LEGAL_IZTRO_J2',
        totalOpenGateCellsIn334: 0,
        overlapNotes: 'Not a V3 registration blocker under existing ~222 J2 precedent (rights: UNRESOLVED + PROVENANCE_NOTE_VI), but required for legal rights clearance of J2 corpus.',
        residualBlockers: ['Legal resolution of root MIT LICENSE vs ancientBook-2.html copyright notice'],
        consequences: '0 immediate cell delta; governs legal posture of released and Tier-1 J2 records.',
      };
    }
    if (id === 'GATE-RIGHTS-WIKISOURCE-02') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'UNRESOLVED_LEGAL_RIGHTS_GATE',
        committedRecordPath: null,
        stagedPackagePath: 'docs/engineering/release-preparation/supporting-wave15-rights-and-blockers/source-rights-decision-closure.v1.json',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        exclusiveCellUnlockAfterScope003AndTech: 4,
        deduplicatedGroupId: 'LEGAL_WIKISOURCE_02',
        totalOpenGateCellsIn334: sets.gateWS02.size,
        overlapNotes: `84 total cells in 334 (${countIntersect(sets.gateWS02, sets.gateScope003)} overlap scope-003, ${countIntersect(sets.gateWS02, sets.gateD7)} overlap D7, ${countIntersect(sets.gateWS02, sets.gateWanli)} are Wanli 1607); 0 standalone unlock today, 4 Batch K1 cells (57 -> 61) ONLY after OD-SUP-TIER1-01 + J1 cohort verifier + "bán" fix.`,
        residualBlockers: [
          'CC BY-SA 3.0/4.0 + GFDL attribution & sources.json:21 reconciliation',
          'OD-SUP-TIER1-01 (scope-003) + J1 cohort verifier in v3Inputs.js for Batch K1',
          'Fix minor "bán" omission on P2:thien_hu:phu_mau:1 + gemini-4-carbon-high review',
        ],
        consequences: 'Required for Batch K1 (4 cells) and legal clearance of 84 total Wikisource-derived cells.',
      };
    }
    if (id === 'GATE-PLATE-NAJ-03') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'UNRESOLVED_HUMAN_PALEOGRAPHY_GATE',
        committedRecordPath: null,
        stagedPackagePath: 'docs/planning/adoption/pending/W1-J4-CORRECTIONS/NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        exclusiveCellUnlockAfterScope003AndTech: 2,
        deduplicatedGroupId: 'PALEOGRAPHY_NAJ_03',
        totalOpenGateCellsIn334: sets.gateNAJ03.size,
        overlapNotes: `37 total cells in 334 (${countIntersect(sets.gateNAJ03, sets.gateScope003)} overlap scope-003, ${countIntersect(sets.gateNAJ03, sets.gateD7)} overlap D7); 0/22 unique NAJ W1 loci expertVerified; 2 HW-02/HW-06 cells unlock ONLY after OD-SUP-TIER1-01 + human paleographer sign-off.`,
        residualBlockers: ['Human paleographic inspection & expertVerified sign-off across 22 NAJ W1 loci'],
        consequences: '0 standalone unlock today; unlocks 2 Tier-1D cells post-scope-003 and clears plate gate across 37 cells.',
      };
    }
    if (id === 'Q1-COSTAR-MAJOR-TAIL') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'PENDING_OWNER_DECISION_INERT',
        committedRecordPath: null,
        stagedPackagePath: 'docs/planning/adoption/pending/Q1-COSTAR-MAJOR-TAIL/DECISION_MEMO.md',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        deduplicatedGroupId: 'SUBSET_OF_CLUSTER_COSTAR_PAIRING',
        totalOpenGateCellsIn334: sets.q1.size,
        overlapNotes: 'STRICT SUBSET (12/12) of CLUSTER_COSTAR_PAIRING (46) AND 12/12 require OD-SUP-TIER1-01 (scope-003). Counting both 12 and 46 double-counts all 12 Q1 cells.',
        residualBlockers: ['OD-SUP-TIER1-01 (MDC-SUPGRP/1#SUP-GRP)', 'OD-Q1-COSTAR-01 Q1-C1/Q1-C2 rulings', 'Reconcile 5 cohostUnresolved fixture drifts'],
        consequences: '0 standalone unlock; advances Q1a (6) or Q1a+Q1b (12) only after SUP-GRP + Q1 rulings.',
      };
    }
    if (id === 'OD-COSTAR-PAIRING-01') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'PENDING_OWNER_DECISION_INERT',
        committedRecordPath: null,
        stagedPackagePath: 'docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        deduplicatedGroupId: 'CLUSTER_94_COSTAR_46',
        totalOpenGateCellsIn334: sets.costarCluster.size,
        overlapNotes: `46 cells (includes all 12 Q1-COSTAR-MAJOR-TAIL cells): 46/46 ALSO require OD-SUP-TIER1-01 (scope-003), 13 overlap OD-SUPBR-EXT-01, 22 require OD-SUP-VERB-HAO-01, 13 require OD-P3-COSTARS, 5 require OD-SUP-J3-COMPOUND-PALACE-01, 2 hit GEOMETRIC_DIA_KIEP_INVARIANT, 1 requires S4, 1 requires MDC-D3/1.`,
        residualBlockers: ['OD-SUP-TIER1-01 (scope-003)', 'OD-Q1-COSTAR-01', 'OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUP-J3-COMPOUND-PALACE-01'],
        consequences: '0 standalone unlock without scope-003 and sub-rulings.',
      };
    }
    if (id === 'OD-SUPBR-EXT-01') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'PENDING_OWNER_DECISION_INERT',
        committedRecordPath: null,
        stagedPackagePath: 'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        deduplicatedGroupId: 'CLUSTER_94_SUPBR_EXT_26',
        totalOpenGateCellsIn334: sets.gateSupbrExt.size,
        overlapNotes: `26 cluster cells (24/26 require scope-003; 16 list OD-SUPBR-EXT-01 in openGates + 13 in CLUSTER_COSTAR + 1 in CLUSTER_SPEC_AUX + 2 elsewhere = 32 total in 334 openGates). Competing Qing WQC/WS3 vs Ming W1V vs Wave 17 Nam Phái Hỏa/Linh tables.`,
        residualBlockers: ['Explicit Owner table selection across WQC/WS3 vs W1V vs Wave 17', 'OD-SUP-TIER1-01 (24/26)', 'OD-SUP-QUANTITY-01 / OD-SUP-VERB-HAO-01'],
        consequences: '0 standalone unlock without table choice, scope-003, and predicate/editorial authoring.',
      };
    }
    if (id === 'SUPCTX-S4') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'PENDING_OWNER_DECISION_INERT',
        committedRecordPath: null,
        stagedPackagePath: 'docs/planning/adoption/pending/MDC-SUPCTX-S4/DECISION_MEMO.md',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        deduplicatedGroupId: 'OVERLAPS_CLUSTER_94_AND_SCOPE003',
        totalOpenGateCellsIn334: sets.gateS4.size,
        overlapNotes: `4 cells in 334 openGates (${[...sets.gateS4].join(', ')}), 3 units in MDC-SUPCTX-S4 spec: 4/4 lie inside the 94-cell domain cluster union AND 4/4 also require OD-SUP-TIER1-01 (scope-003).`,
        residualBlockers: ['New append-only contract ID MDC-SUPCTX-S4/1 (Option A) due to parseV2ScopeExtension contractId uniqueness', 'OD-SUP-TIER1-01 + cluster rulings'],
        consequences: '0 exclusive cells outside scope-003 + 94-cell clusters; cleanly resolves S4 deadlock when ready.',
      };
    }
    if (id === 'OD-P2-HAO-01') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'PENDING_OWNER_DECISION_INERT',
        committedRecordPath: null,
        stagedPackagePath: 'docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        deduplicatedGroupId: 'CLUSTER_94_HAO_8',
        totalOpenGateCellsIn334: sets.gateHaoId.size,
        overlapNotes: `8 cells in CLUSTER_HAO_INTERPRETATION (5 require scope-003, 5 require OD-P3-COSTARS, 2 require OD-SUP-THAN-01); 21 additional cells in 334 openGates carry GATE-P2-HAO-IDENTITY-05 (11 mathematically unreachable Hao clauses + Bác Sĩ ring cells).`,
        residualBlockers: ['Bác Sĩ (dai_hao/tieu_hao) vs Thái Tuế (tue_pha) vs Phá Quân identity ruling', 'OD-SUP-TIER1-01 / OD-P3-COSTARS / OD-SUP-THAN-01'],
        consequences: 'Resolves Hao identity & drops 11 impossible clauses; 0 standalone release without co-star/scope-003.',
      };
    }
    if (id === 'OD-SPEC-AUX-VAR-01') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'PENDING_OWNER_DECISION_INERT',
        committedRecordPath: null,
        stagedPackagePath: 'docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        deduplicatedGroupId: 'CLUSTER_94_SPEC_AUX_14',
        totalOpenGateCellsIn334: sets.specAuxCluster.size,
        overlapNotes: '14 cells (7 require scope-003, 8 GATE-EDITION-VARIANT-04, 5 OD-SUP-VERB-HAO-01, 2 S4, 2 OD-P3-COSTARS, 1 OD-SUPBR-EXT-01). Preserves Ming W1 vs Qing J3 female polarity reversals side-by-side.',
        residualBlockers: ['GATE-EDITION-VARIANT-04 side-by-side display ruling', 'OD-SUP-TIER1-01 / OD-SUP-VERB-HAO-01 / S4'],
        consequences: 'Preserves school disagreements without synthetic merging; 0 standalone immediate release.',
      };
    }
    if (id === 'MDC-D7/1') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'PENDING_OWNER_DECISION_INERT',
        committedRecordPath: null,
        stagedPackagePath: 'docs/planning/adoption/pending/D7/D7.decision-record.md',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        deduplicatedGroupId: 'TEMPORAL_D7_38',
        totalOpenGateCellsIn334: sets.gateD7.size,
        overlapNotes: `38 cells in 334 (29 in 241-ledger + 9 W20/W21 Quanshu; ${countIntersect(sets.gateD7, sets.gateScope003)} overlap scope-003, ${countIntersect(sets.gateD7, sets.gateWS02)} overlap WS-02, ${countIntersect(sets.gateD7, sets.gateNAJ03)} overlap NAJ-03). Note: staged MDC-D7/1#D7-LN1 covers LUU_THAI_TUE pointer only, not DAI_VAN/TIEU_VAN/LUU_NIEN.`,
        residualBlockers: ['Owner temporal scope ruling beyond D7-LN1 (Đầu Quân/Lưu Niên/Đại Tiểu Hạn)', 'Overlapping WS-02 / NAJ-03 / scope-003 gates'],
        consequences: '0 standalone V3 supporting cell release from D7-LN1 alone.',
      };
    }
    if (id === 'OD-SRC-TB-01') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'ALREADY_COMMITTED_OWNER_DECISION',
        committedRecordPath: 'docs/planning/adoption/OD-SRC-TB-01.decision.md',
        stagedPackagePath: null,
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        deduplicatedGroupId: 'COMMITTED_BAR_TB_171',
        totalOpenGateCellsIn334: 0,
        overlapNotes: `Decided 2026-11-14 (already committed): bars 171 Tân Biên cells from verbatim commit; 5 non-barred W21 SOURCE_REVIEW_RESOLUTION backups target already-RELEASED cells (0 net new cells).`,
        residualBlockers: ['171 cells remain barred absent authorized PDF reconstruction/re-decision; 5 W21 backups also carry GATE-RIGHTS-WIKISOURCE-02'],
        consequences: 'Preserves 171 Tân Biên bar; 0 net cell gain.',
      };
    }
    if (id === 'OD-SUP-KV-01') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'ALREADY_COMMITTED_OWNER_DECISION',
        committedRecordPath: 'docs/planning/adoption/OD-SUP-KV-01.decision.md',
        stagedPackagePath: null,
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        deduplicatedGroupId: 'COMMITTED_BAR_KV_13',
        totalOpenGateCellsIn334: 0,
        overlapNotes: `Decided 2026-11-13 (already committed): Point 2 bars 12 joint Khôi–Việt palace cells; Point 4 bars 1 Ming/Qing variant cell (thien_khoi:tat_ach) until Ming plate verified.`,
        residualBlockers: ['13 cells remain excluded by committed Owner decision'],
        consequences: 'Preserves 13 Khôi–Việt bars; 0 net cell gain.',
      };
    }
    if (id === 'Wanli-1607-School-Reconciliation') {
      return {
        decisionId: id,
        w23Category: entry.category,
        committedStatus: 'PENDING_OWNER_DECISION_INERT',
        committedRecordPath: null,
        stagedPackagePath: 'docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json',
        naiveDirectCellUnlockInW23: entry.directCellUnlock,
        exclusiveCellUnlockStandalone: 0,
        deduplicatedGroupId: 'SCHOOL_WANLI_1607_43',
        totalOpenGateCellsIn334: sets.gateWanli.size,
        overlapNotes: `43 pipeline cells (+ 1 backup = 44 records: 23 PLACEMENT_CONFLICT, 10 NAME_COLLISION, 5 PALACE_SCOPE_CONFLICT, 6 CONDITIONAL_EQUIVALENCE). 43/43 ALSO carry GATE-RIGHTS-WIKISOURCE-02 and GATE-HIST-AUTH-04.`,
        residualBlockers: ['Dedicated research-only school profile contract', 'GATE-RIGHTS-WIKISOURCE-02 (43/43)', 'GATE-HIST-AUTH-04 (43/43)', 'Not yet implemented in V3 pipeline'],
        consequences: '0 public V3 release without isolated school profile + rights + historical authentication.',
      };
    }
    throw new Error(`Unhandled decisionCatalog16 id: ${id}`);
  });

  const naiveSum = catalog16.reduce((acc, d) => acc + d.directCellUnlock, 0);
  assert(naiveSum === 268, `Expected decisionCatalog16 naive sum 268, got ${naiveSum}`);

  // 4. C06: Major-star residuals (13 missing cells + M3:menh:that_sat:19)
  const majorCandidates = v3Release.candidates.filter((c) => !c.publicContent || c.unitId?.startsWith('M3:') || c.unitId?.startsWith('P2M3:') || !['giai_than', 'thien_khong', 'thai_tue', 'tuong_quan', 'luu_ha', 'pha_toai', 'kiep_sat', 'da_la', 'linh_tinh', 'hoa_tinh', 'dia_kiep', 'loc_ton', 'huu_bat', 'ta_phu', 'van_khuc', 'van_xuong'].includes(c.publicContent.starId));
  const majorStarSet = new Set(['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan']);
  const releasedMajorCells = new Set(
    v3Release.candidates
      .filter((c) => c.publication === 'released' && majorStarSet.has(c.publicContent.starId))
      .map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`),
  );
  const releasedMajorMenhCells = new Set([...releasedMajorCells].filter((c) => c.endsWith(':menh')));
  assert(releasedMajorCells.size === 155, `Expected 155 released major cells, got ${releasedMajorCells.size}`);
  assert(releasedMajorMenhCells.size === 14, `Expected 14 released Mệnh major cells, got ${releasedMajorMenhCells.size}`);
  assert(majorCandidates.length > 0, 'Major candidates sanity check');

  const ct13Dispositions = w14Ct.priority2Remaining13Audit.cells;
  assert(ct13Dispositions.length === 13, `Expected 13 missing Major-Star cells, got ${ct13Dispositions.length}`);

  const w21ByCell = new Map(w21.workstreamE_majorStars13PlusThatSat19.records14.map((r) => [r.cell, r]));
  const w22GroupAByCell = new Map(w22.workstreamJ_final13AndThatSat19.groupA_noNewPrimaryEvidence8.map((r) => [r.cell, r]));
  const w22GroupBByCell = new Map(w22.workstreamJ_final13AndThatSat19.groupB_newlyContextualized5AndThatSat19.map((r) => [r.cell, r]));

  const eightNoNewPrimary = [];
  const fiveContextualized = [];
  for (const row of ct13Dispositions) {
    const [palaceId, starId] = row.cell.split(':');
    const starPalaceKey = `${starId}:${palaceId}`;
    assert(!releasedMajorCells.has(starPalaceKey), `Missing CT13 cell unexpectedly released: ${starPalaceKey}`);
    const w21Rec = w21ByCell.get(row.cell);
    assert(w21Rec, `Missing w21 record for ${row.cell}`);
    if (w21Rec.newEvidenceStatus === 'NO_NEW_PRIMARY_EVIDENCE_FOUND') {
      const w22A = w22GroupAByCell.get(row.cell);
      assert(w22A, `Missing w22 groupA record for ${row.cell}`);
      eightNoNewPrimary.push({
        cell: row.cell,
        category: row.category,
        decisionGroupId: row.decisionGroupId,
        stagedUnitId: row.stagedUnitId,
        w21NewEvidenceStatus: w21Rec.newEvidenceStatus,
        w22DeepenedNotes: w22A.quanshuContextualNotes ?? w22A.deepenedSources ?? 'See wave22 groupA_noNewPrimaryEvidence8',
        preservedHumanPlateGates: w22A.preservedHumanPlateGates,
        remainingBlockers: w21Rec.remainingBlockers,
      });
    } else {
      assert(w21Rec.newEvidenceStatus === 'NEW_EXTERNAL_PRIMARY_CONTEXT_CAPTURED', `Unexpected status ${w21Rec.newEvidenceStatus}`);
      const w22B = w22GroupBByCell.get(row.cell);
      assert(w22B, `Missing w22 groupB record for ${row.cell}`);
      fiveContextualized.push({
        cell: row.cell,
        category: row.category,
        decisionGroupId: row.decisionGroupId,
        stagedUnitId: row.stagedUnitId,
        w21NewEvidenceStatus: w21Rec.newEvidenceStatus,
        evidenceDossierSummary: w22B.evidenceDossierSummary,
        palaceSpecificSupportOverclaimed: false,
        palaceSpecificQualificationNote:
          row.cell === 'huynh_de:thai_duong'
            ? 'Vol. 1 問太陽 provides global luminosity/gender baseline only — zero standalone Huynh Đệ override of J2:556.'
            : row.cell === 'phuc_duc:thien_luong'
              ? 'Vol. 1 問天梁 mentions trine 逢太陽於福德三合 only — zero standalone Phúc Đức own-entry in J1/J2/W1/1607.'
              : row.cell === 'tat_ach:thien_luong'
                ? 'Vol. 1 問天梁 states protective role at 疾厄 yet conflicts directly with J2:666 (下部疾) & J2:669 (心氣疾); J2/W1/1607 own-entry absent.'
                : row.cell === 'tat_ach:thai_duong'
                  ? 'Vol. 1 問太陽 corroborates ocular theme, still blocked on OD-CT13-01, D3-HUA-AGREE, and human W1 plate v2_f0012.jpg punctuation.'
                  : 'Vol. 1 問太陽 corroborates J2:608 favourable Miao/Wang limb, while J2:604, OPEN:J2-604-LEFT, and OPEN:SET-OUTSIDE-PALACE remain unresolved.',
        preservedHumanPlateGates: w22B.preservedHumanPlateGates,
        remainingBlockers: w21Rec.remainingBlockers,
      });
    }
  }
  assert(eightNoNewPrimary.length === 8, `Expected 8 lacking new primary passages, got ${eightNoNewPrimary.length}`);
  assert(fiveContextualized.length === 5, `Expected 5 newly contextualized cells, got ${fiveContextualized.length}`);

  const artifactWithoutSha = {
    schema: 'b3.supporting-wave24-tier1-and-decisions/1',
    wave: 'WAVE_24',
    workstream: 'WS_C_C01_C06_TIER1_AND_DECISIONS',
    baselineHeadSha: '28f083d383a003682edf5632090edb47705f8b92',
    status: 'INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    governanceDisclaimer:
      'FAIL-CLOSED RESEARCH, INTEGRITY RECONCILIATION & DECISION AUDIT ONLY. Zero V3 units are released, zero domain contracts are adopted, zero editorial reviews are approved, zero Owner approvals are fabricated, zero historical sources are authenticated, zero legal rights are cleared, and zero protected files are modified.',
    inputArtifactPins,
    c01Tier1IntegrityReconciliation: {
      liveAuthorityState: {
        v3DomainAuthorityBase: V3_DOMAIN_AUTHORITY_BASE,
        v3DomainAuthorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
        activeSupportingKeys: liveSupportingActiveKeys,
        inactiveScope003Keys: scope003Contracts,
        v3InputsDecisionForBlockerHasSupBr: v3InputsText.includes("'MDC-SUPBR/1#SUP-BR'"),
        v3InputsDecisionForBlockerHasSupSet: v3InputsText.includes("'MDC-SUPSET/1#SUP-JI'"),
        v3InputsDecisionForBlockerHasSupGrp: v3InputsText.includes("'MDC-SUPGRP/1#SUP-GRP'"),
      },
      liveV3ReleaseState: {
        v3ReleaseLfSha256: inputArtifactPins.find((p) => p.path.endsWith('v3-release.v1.json')).lfSha256,
        totalCandidates: v3Release.candidates.length,
        releasedUnits: v3Release.candidates.filter((c) => c.publication === 'released').length,
        withheldUnits: v3Release.candidates.filter((c) => c.publication === 'withheld').length,
        majorReleasedDistinctCells: releasedMajorCells.size,
        majorMenhReleasedDistinctCells: releasedMajorMenhCells.size,
      },
      pureJ2CohortTotals: {
        pureJ2DistinctCells: 24,
        singleRegimeUnits: singles20.length,
        splitRegimeUnits: splits13.length,
        totalAtomicUnits: atomic33.length,
        remediatedV2UnitsCount: t2.wave15DefectRemediationSummary?.remediatedUnitIds?.length ?? 4,
        excludedBatchK1Cells: t2.excludedBatchK1.distinctCellCount,
        excludedBatchK1Units: t2.excludedBatchK1.unitCount,
        excludedBatchK1Gate: t2.excludedBatchK1.blockingGateId,
        excludedBatchK1MinorDefectTracked: t2.excludedBatchK1.pr917FifthMinorDefectTracked.unitId,
        zeroByteDriftVerifiedUnits: zeroByteDriftCount,
        byteDriftCount: 0,
      },
      priorAdvisoryReviewsReconciled: {
        wave10CarbonReview: {
          path: 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/od-sup-tier1-01-carbon-review.v1.json',
          status: carbonRev.status,
          ownerAuthorized: carbonRev.ownerAuthorized,
          recommendations: Object.fromEntries(
            Object.entries(carbonRev.contractRecommendations).map(([k, v]) => [k, v.recommendation]),
          ),
        },
        wave14EvidenceClosure: {
          path: 'docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/tier1-28-independent-evidence-closure.v1.json',
          packageSha256: w14Closure.packageSha256,
          defectsFlaggedInPr917: 5,
          pureJ2DefectsRemediatedInPr928: 4,
          batchK1DefectIsolated: 1,
        },
        wave15AuthorityReadiness: {
          path: 'docs/engineering/release-preparation/supporting-wave15-authority-readiness/wave15-owner-decision-readiness.v1.json',
          status: w15Auth.status,
          ownerAuthorized: w15Auth.ownerAuthorized,
          governanceStopEnforced: w15Auth.governanceStopEnforced,
        },
        wave16AutonomousPilot: {
          path: 'docs/engineering/release-preparation/supporting-wave16-autonomous-pilot/tier1-autonomous-pilot-dryrun.v1.json',
          status: w16Pilot.status,
          ownerAuthorized: w16Pilot.ownerAuthorized,
          liveDelegationExists: w16Pilot.liveDelegationExists,
          liveHardBlocks: 6,
        },
      },
      reconciliationOfW23ZeroOf301Progressable: {
        activeScopeUnreleasedCells: 301,
        eligibleToProgressNow: 0,
        reasons: [
          'Live AUTHORITY_V2 (048371b3) activates only MDC-SUPCTX/1 (S1-S3); MDC-SUPBR/1, MDC-SUPSET/1, MDC-SUPGRP/1, S4, D2, D4, D7 are all INACTIVE.',
          'v3Inputs.js V3_DECISION_FOR_BLOCKER maps only SUP-EX1/ZONE/SOLO and omits SUP-BR, SUP-JI, SUP-SISHA, SUP-SHA, SUP-GRP.',
          'All 24 Tier-1 pure-J2 cells (33 atomic units) are staged outside v3-release.v1.json and carry editorialReviewStatus: NOT_REVIEWED_AUTOMATED_PRECHECK_ONLY.',
          'The 3 S1-S3-only split-regime sub-units (P2:da_la:phuc_duc:1, P2:van_khuc:no_boc:3, P2:da_la:tai_bach:3) cannot unlock their cells standalone because sibling sub-units require unadopted MDC-SUPBR/1 / MDC-SUPSET/1 under cellCoherenceGateDecisions and the anti-partial-coverage guard.',
          'The remaining 277 active unreleased cells hit additional unadopted domain clusters (94), temporal D7 (38), NAJ plate human sign-off (37), Wikisource rights (84), Wanli 1607 school isolation (43), or primary text capture (34).',
        ],
      },
    },
    c02SplitRegimeIndependentVerification: {
      verifiedAtomicUnitsTotal: atomic33.length,
      verifiedSplitRegimeUnitsCount: splits13.length,
      verifiedSingleRegimeUnitsCount: singles20.length,
      verifiedSplitControlEvaluations: verifiedSplitControls,
      verifiedSingleControlEvaluations: verifiedSingleControls,
      verifiedTotalControlEvaluations: verifiedSplitControls + verifiedSingleControls,
      liveAuthorityPositiveMatches: livePositiveMatches,
      allEvaluatedUnresolvedUnderLiveAuthority: true,
      simulatedScope003ParityCount: verifiedSplitControls + verifiedSingleControls,
      siblingCellCoherenceAudits,
      antiPartialCoverageChecks,
      splitUnitAudits,
    },
    c03EditorialSubmissionIndex: {
      totalAtomicCandidates: submissionIndex33.length,
      approvedCount: 0,
      publishedCount: 0,
      submissionReadyNowCount: 0,
      targetReviewerPolicy: 'b3-release-policy/3',
      targetReviewerProfile: 'carbon-high-editorial',
      targetReviewerModel: 'gemini-4-carbon-high',
      targetReviewerDelegation: 'OD-REV-DEFAULT-AGY-01',
      prerequisiteAuthorityGate: 'OD-SUP-TIER1-01 (AUTHORITY_V2.scope-003.staged.json) + PR1 adoption + PR2 base move + V3 WITHHELD registration',
      candidates33: submissionIndex33,
    },
    c04c05DecisionCatalog16AuditAndMinimalSequence: {
      naiveDirectCellUnlockSum: naiveSum,
      activeUnreleasedSupportingCells: 301,
      w17ClusterUnionCells: cluster94Union.size,
      w17Q1SubsetOfCostarCells: countIntersect(sets.q1, sets.costarCluster),
      s4OverlapWithCluster94UnionCells: countIntersect(sets.gateS4, cluster94Union),
      wanliOverlapWithWs02AndHistAuthCells: countIntersect(sets.gateWanli, sets.gateWS02),
      committedAlreadyBarredCells: {
        odSrcTb01TanBien: tbBarred,
        odSupKv01Point2Joint: kvPt2Barred,
        odSupKv01Point4Variant: kvPt4Barred,
        totalBarredByCommittedOwnerDecisions: tbBarred + kvPt2Barred + kvPt4Barred,
      },
      auditedCatalog16,
      queueCrossReference: {
        odDelTier101InOwnerQueue: queueV1.queue[0].decisionKey,
        odDelTier101InW23Catalog16: false,
        liveProductionDelegationNote:
          'OD-DEL-TIER1-01 (pin 714ca04f...) is NOT in decisionCatalog16; while LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE holds, OD-SUP-TIER1-01 can proceed via manual reviewed PRs (PR1 adoption + PR2 base move + WITHHELD registration + gemini-4-carbon-high review) without requiring autonomous execution.',
        majorStarQueuesNotInSupportingCatalog16: ['M3:menh:that_sat:19', 'OD-CT13-01..06'],
      },
      minimalOwnerDecisionSequence: {
        full334Assured: false,
        why33To334NotAssured:
          'Advancing 33 -> 334 requires resolving external legal rights (GATE-RIGHTS-WIKISOURCE-02 across 84 cells, GATE-RIGHTS-IZTRO-01), human paleographic inspection (GATE-PLATE-NAJ-03 across 22 loci / 37 cells), historical authentication (GATE-HIST-AUTH-04 across 53 W20/W21 cells), 34 heading-only primary text captures, temporal scope beyond D7-LN1 (38 cells), and competing classical tables (43 Wanli 1607 + 26 Hỏa/Linh).',
        steps: [
          {
            step: 1,
            priority: 'P0_HIGHEST_ROI',
            decisionId: 'OD-SUP-TIER1-01',
            optionalCompanion: 'OD-DEL-TIER1-01 (optional while live autonomous execution is unavailable; manual PRs suffice)',
            exactScope: 'AUTHORITY_V2.scope-003.staged.json (MDC-SUPBR/1#SUP-BR, MDC-SUPSET/1#SUP-{JI,SISHA,SHA}, MDC-SUPGRP/1#SUP-GRP)',
            pinnedSha256: inputArtifactPins.find((p) => p.path.endsWith('AUTHORITY_V2.scope-003.staged.json')).lfSha256,
            conditionalCellRange: '33 -> 57 (+24 distinct pure-J2 cells / +33 atomic units; +1 distinct star kinh_duong)',
            reviewerObligations: 'Two-PR adoption + base move -> V3 WITHHELD registration -> 33 fresh digest-bound default-tier gemini-4-carbon-high editorial reviews under b3-release-policy/3 (OD-REV-DEFAULT-AGY-01)',
            exclusions: ['S4_SUP_XIANGSHENG', 'WIKISOURCE_BATCH_K1 (4 cells)', 'NAJ_W1_PLATE_GATED (HW-02/06)', 'D2/D4/D5/D7', 'Q1_COSTAR_MAJOR_TAIL'],
            rollback: 'Revert V3_DOMAIN_AUTHORITY_V2_BASE to 048371b397227c5c585fb26be3c106e1a71eddd7 and v3-release.v1.json to ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421.',
            remainsBlockedAfterStep: '301 - 24 = 277 unreleased supporting cells remain blocked.',
          },
          {
            step: 2,
            priority: 'P0_PARALLEL_MAJOR_UNIT',
            decisionId: 'M3:menh:that_sat:19',
            exactScope: 'Opt-in isolated successor seam wave2ThatSat19IsolatedSuccessor.js (CONJUNCTIVE_ZONE on 09a + W2B-TS19-TS09A LIVE_PEER)',
            pinnedSha256: inputArtifactPins.find((p) => p.path.endsWith('wave16-that-sat-19-isolated-handoff.v1.json')).lfSha256,
            conditionalCellRange: '+0 distinct cells (menh:that_sat already released; +1 Mệnh unit 203 -> 204 Major / 237 -> 238 total V3)',
            reviewerObligations: 'Fresh Round-2 default-tier gemini-4-carbon-high review on staged REVISIONS-32 candidate (contentDigest 2fff637ebaad0e170834cdc7e5b3f2f9d83a97766d3490ae8ee3b1e5900b6616) + 0/237 drift check on M3:menh:liem_trinh:09 (18991308...)',
            exclusions: ['Direct edits to wave2-* files', '13 missing Major-Star cells (OD-CT13-01..06)'],
            rollback: 'Disable opt-in isolated seam; frozen wave2b-units and wave2-* remain untouched.',
            remainsBlockedAfterStep: '13/168 unreleased Major-Star cells remain blocked.',
          },
          {
            step: 3,
            priority: 'P1_DEFER_OR_UNBUNDLED_TRIAGE',
            decisionId: 'OD-DOM-CLUSTERS-94-01 / External Gates / OD-CT13-01..06',
            exactScope: 'Non-Tier-1 semantic domain clusters (94 cells), Batch K1 rights (GATE-RIGHTS-WIKISOURCE-02 -> +4 cells), NAJ W1 paleography (GATE-PLATE-NAJ-03 -> +2/+37), S4 deadlock (MDC-SUPCTX-S4/1), D7 beyond D7-LN1, Wanli 1607 isolation, and CT13 (13 Major cells)',
            conditionalCellRange: 'Conditional only on joint satisfaction of domain, rights, paleographic, and editorial gates; 33 -> 334 is NOT assured.',
            remainsBlockedAfterStep: 'All external corpus rights/auth, human plate verification, and unauthored primary captures.',
          },
        ],
      },
    },
    c06MajorStarResidualsAudit: {
      releasedDistinctCells: releasedMajorCells.size,
      totalDistinctCells: 168,
      releasedMenhDistinctCells: releasedMajorMenhCells.size,
      missingDistinctCellsCount: ct13Dispositions.length,
      extraUnitOnExistingMenhCell: {
        unitId: 'M3:menh:that_sat:19',
        cell: 'menh:that_sat',
        distinctCellDelta: 0,
        unitDeltaIfApproved: 1,
        keptStrictlySeparateFrom155Of168DistinctCells: true,
        wave12RejectedDigest: ts32.wave12RejectedDigest,
        wave15IsolatedPackageStatus: w15Ts19.status,
        wave16IsolatedHandoffStatus: w16Ts19.status,
        revisions32Candidate: {
          stagedInRevisionsDir: ts32.stagedInRevisionsDir,
          eligibleForRound2ReviewNow: ts32.eligibleForRound2ReviewNow,
          baseDigest: ts32.verification.baseDigest,
          candidateEditorialVersion: ts32.verification.candidateEditorialVersion,
          candidateContentDigest: ts32.verification.candidateContentDigest,
          lowFindingsAddressedCount: ts32.lowFindingsAddressed.length,
        },
        liemTrinh09InvariancePreserved: {
          starId: w16Ts19.v3ReleaseInvarianceProof.liemTrinh09StarId,
          contentDigest: w16Ts19.v3ReleaseInvarianceProof.liemTrinh09ContentDigest,
          releasedDigestDriftCount: w16Ts19.v3ReleaseInvarianceProof.releasedDigestDriftCount,
        },
      },
      missing13Breakdown: {
        nonAbsentJ2WithheldSuccessorsCount: ct13Dispositions.filter((c) => c.category === 'NON_ABSENT_J2_WITHHELD_SUCCESSOR').length,
        absentOwnEntryInJ2AndW1J4Count: ct13Dispositions.filter((c) => c.category === 'ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4').length,
        lackingNewPrimaryPassagesIn971And981Count: eightNoNewPrimary.length,
        newlyContextualizedIn971And981Count: fiveContextualized.length,
        actionableNowWithoutOwnerOrPlateGates: 0,
        eightLackingNewPrimaryPassages: eightNoNewPrimary,
        fiveNewlyContextualizedCells: fiveContextualized,
      },
      ct13PackageCeilingNote: ct13Pkg.coverageCeilingsProjectionNote,
    },
  };

  const packageSha256 = crypto
    .createHash('sha256')
    .update(canonicalJson(artifactWithoutSha), 'utf8')
    .digest('hex');

  return {
    artifact: { ...artifactWithoutSha, packageSha256 },
    stats: {
      packageSha256,
      atomicUnits33: atomic33.length,
      splitRegimeUnits13: splits13.length,
      singleRegimeUnits20: singles20.length,
      totalControls174: verifiedSplitControls + verifiedSingleControls,
      splitControls85: verifiedSplitControls,
      singleControls89: verifiedSingleControls,
      naiveCatalog16Sum: naiveSum,
      majorReleasedDistinct: releasedMajorCells.size,
      majorMissingDistinct: ct13Dispositions.length,
    },
  };
}

export function parsePorcelainV1Z(porcelainZ) {
  assert(typeof porcelainZ === 'string', 'porcelainZ must be a string');
  const tokens = porcelainZ.split('\0');
  const paths = [];
  let i = 0;
  while (i < tokens.length) {
    const rec = tokens[i];
    i += 1;
    if (rec === '') continue;
    assert(rec.length >= 4 && rec[2] === ' ', `Malformed porcelain -z record: ${JSON.stringify(rec)}`);
    const x = rec[0];
    const y = rec[1];
    const p1 = rec.slice(3);
    assert(p1.length > 0, `Empty path in porcelain -z record: ${JSON.stringify(rec)}`);
    paths.push(p1);
    if (x === 'R' || x === 'C' || y === 'R' || y === 'C') {
      assert(i < tokens.length && tokens[i].length > 0, `Missing rename/copy second path after ${JSON.stringify(rec)}`);
      paths.push(tokens[i]);
      i += 1;
    }
  }
  return paths;
}

export function checkOwnedFilesOnly({ repoRoot = REPO_ROOT, baseRef = 'origin/main', allowedPaths = OWNED_FILES_REL } = {}) {
  const allowedSet = new Set(allowedPaths);

  // (a) Committed diff against baseRef...HEAD (fail-closed if baseRef cannot be resolved)
  try {
    execFileSync('git', ['rev-parse', '--verify', `${baseRef}^{commit}`], { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (err) {
    throw new Error(`verifyWave24Tier1AndDecisions: Cannot resolve baseRef ${baseRef}: ${err?.message ?? err}`);
  }
  const diffOut = execFileSync('git', ['diff', '-z', '--name-only', `${baseRef}...HEAD`], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const committedDiffFiles = diffOut.split('\0').filter((s) => s.length > 0);
  for (const rel of committedDiffFiles) {
    assert(allowedSet.has(rel), `Non-owned / protected file modified in committed diff (${baseRef}...HEAD): ${rel}`);
  }

  // (b) Working tree & untracked files (git status --porcelain=v1 -z --untracked-files=all)
  const statusOut = execFileSync('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all'], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const workingTreeFiles = parsePorcelainV1Z(statusOut);
  for (const rel of workingTreeFiles) {
    assert(allowedSet.has(rel), `Non-owned / protected file modified in working tree: ${rel}`);
  }

  const allTouched = [...new Set([...committedDiffFiles, ...workingTreeFiles])];
  return {
    baseRef,
    committedDiffCheckRan: true,
    workingTreeCheckRan: true,
    committedDiffFiles,
    workingTreeFiles,
    committedDiffFilesCount: committedDiffFiles.length,
    workingTreeFilesCount: workingTreeFiles.length,
    touchedFilesCount: allTouched.length,
  };
}

export function verifyWave24Tier1AndDecisions() {
  const jsonText = checkLfAndPathHygiene(PKG_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  const tier1MdText = checkLfAndPathHygiene(TIER1_AUDIT_MD_PATH);
  const majorMdText = checkLfAndPathHygiene(MAJOR_AUDIT_MD_PATH);
  checkLfAndPathHygiene(__filename);

  const onDisk = JSON.parse(jsonText);

  // 1. Fail-closed governance locks
  assert(onDisk.schema === 'b3.supporting-wave24-tier1-and-decisions/1', 'Unexpected schema');
  assert(onDisk.status === 'INERT', 'status must be INERT');
  assert(onDisk.publication === 'WITHHELD', 'publication must be WITHHELD');
  assert(onDisk.registeredInV3Release === false, 'registeredInV3Release must be false');
  assert(onDisk.interpretationAllowed === false, 'interpretationAllowed must be false');
  assert(onDisk.ownerAuthorized === false, 'ownerAuthorized must be false');
  assert(onDisk.releaseAuthorized === false, 'releaseAuthorized must be false');
  assert(onDisk.isPermissionToPublish === false, 'isPermissionToPublish must be false');
  assert(onDisk.claimedReleasedDelta === 0, 'claimedReleasedDelta must be 0');
  assert(onDisk.sourceAuthentication === 'UNRESOLVED', 'sourceAuthentication must be UNRESOLVED');
  assert(onDisk.rights === 'UNRESOLVED', 'rights must be UNRESOLVED');
  assert(onDisk.expertVerified === false, 'expertVerified must be false');

  // 2. Canonical packageSha256 self-check & deterministic rebuild parity
  const { packageSha256: recordedSha, ...withoutSha } = onDisk;
  const recomputedSha = crypto
    .createHash('sha256')
    .update(canonicalJson(withoutSha), 'utf8')
    .digest('hex');
  assert(recordedSha === recomputedSha, `packageSha256 mismatch: ${recordedSha} !== ${recomputedSha}`);

  const rebuilt = buildWave24Artifact();
  assert(
    rebuilt.artifact.packageSha256 === recordedSha,
    `Rebuilt packageSha256 drift: rebuilt=${rebuilt.artifact.packageSha256} vs disk=${recordedSha}`,
  );
  assert(
    canonicalJson(rebuilt.artifact) === canonicalJson(onDisk),
    'Rebuilt JSON differs from disk artifact',
  );

  // 3. Markdown pin checks
  assert(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');
  assert(tier1MdText.includes(recordedSha), 'TIER1_SUBMISSION_AND_DECISION_AUDIT.md must pin packageSha256');
  assert(majorMdText.includes(recordedSha), 'MAJOR_STAR_RESIDUALS_AUDIT.md must pin packageSha256');
  assert(tier1MdText.includes('2fff637ebaad0e170834cdc7e5b3f2f9d83a97766d3490ae8ee3b1e5900b6616') || majorMdText.includes('2fff637ebaad0e170834cdc7e5b3f2f9d83a97766d3490ae8ee3b1e5900b6616'), 'Major audit doc must pin REVISIONS-32 contentDigest');

  // 4. Protected-path non-mutation check across BOTH committed diff (origin/main...HEAD) and working tree
  const gitCheck = checkOwnedFilesOnly({ repoRoot: REPO_ROOT, baseRef: 'origin/main', allowedPaths: OWNED_FILES_REL });

  return {
    ok: true,
    ...rebuilt.stats,
    committedDiffCheckRan: gitCheck.committedDiffCheckRan,
    workingTreeCheckRan: gitCheck.workingTreeCheckRan,
    committedDiffFilesCount: gitCheck.committedDiffFilesCount,
    workingTreeFilesCount: gitCheck.workingTreeFilesCount,
    touchedFilesCount: gitCheck.touchedFilesCount,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (args.has('--write')) {
    const { artifact, stats } = buildWave24Artifact();
    fs.mkdirSync(path.dirname(PKG_JSON_PATH), { recursive: true });
    fs.writeFileSync(PKG_JSON_PATH, `${JSON.stringify(artifact, null, 2)}\n`, 'utf8');
    console.log(JSON.stringify({ written: PKG_JSON_REL, ...stats }, null, 2));
    return;
  }
  if (args.has('--check') || args.size === 0) {
    const res = verifyWave24Tier1AndDecisions();
    console.log(JSON.stringify(res, null, 2));
    return;
  }
  throw new Error(`Unknown CLI flags: ${[...args].join(' ')}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
