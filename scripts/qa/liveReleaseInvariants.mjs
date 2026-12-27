import crypto from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import {
  AI_DECISION_VALUES,
  AI_RELEASE_LEDGER_SCHEMA,
  AI_RUBRIC_VERSION,
  DIMENSIONS,
  REVIEWER_MODEL_POLICY,
  VERDICTS,
} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import {
  RELEASE_POLICY,
  canonicalJson,
  sha256Hex,
} from '../../backend/src/knowledge/stars/starContent.js';
import { isIsoTimestamp } from '../../backend/src/knowledge/stars/starReleaseGates.js';
import { V3_ARTIFACT_SCHEMA } from '../../backend/src/knowledge/v3Release/v3Content.js';
import {
  V3_LIBRARY,
  deriveV3Release,
  readV3Inputs,
} from '../../backend/scripts/buildV3Release.mjs';

const SHA256 = /^[0-9a-f]{64}$/u;

function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  return Object.fromEntries(
    Object.keys(value).sort().map((key) => [key, canonicalSort(value[key])]),
  );
}

function sha256SortedJson(value) {
  return crypto.createHash('sha256').update(JSON.stringify(canonicalSort(value)), 'utf8').digest('hex');
}

export function verifyHistoricalJsonDigest(doc, digestKey, { mode = 'canonicalJson' } = {}) {
  if (doc === null || typeof doc !== 'object' || Array.isArray(doc)) {
    throw new Error(`HISTORICAL_JSON_DIGEST_INVALID:${String(digestKey)}`);
  }
  if (typeof digestKey !== 'string' || digestKey.length === 0) {
    throw new Error('HISTORICAL_JSON_DIGEST_KEY_INVALID');
  }
  const digest = doc[digestKey];
  if (typeof digest !== 'string' || !SHA256.test(digest)) {
    throw new Error(`HISTORICAL_JSON_DIGEST_INVALID:${digestKey}`);
  }
  const { [digestKey]: _ignored, ...body } = doc;
  let computed;
  if (mode === 'canonicalJson') {
    computed = sha256Hex(canonicalJson(body));
  } else if (mode === 'sortedJson') {
    computed = sha256SortedJson(body);
  } else {
    throw new Error(`HISTORICAL_JSON_DIGEST_MODE:${String(mode)}`);
  }
  if (computed !== digest) {
    throw new Error(`HISTORICAL_JSON_DIGEST_MISMATCH:${digestKey}`);
  }
  return { ok: true, digestKey, mode, digest };
}

function isValidLedgerDecision(decision) {
  if (decision === null || typeof decision !== 'object' || Array.isArray(decision)) return false;
  if (!AI_DECISION_VALUES.includes(decision.decision)) return false;
  if (typeof decision.profileId !== 'string' || decision.profileId.length === 0) return false;
  if (typeof decision.model !== 'string' || !REVIEWER_MODEL_POLICY.models.includes(decision.model)) return false;
  if (decision.rubricVersion !== AI_RUBRIC_VERSION) return false;
  if (typeof decision.reviewedDigest !== 'string' || !SHA256.test(decision.reviewedDigest)) return false;
  if (typeof decision.reportSha256 !== 'string' || !SHA256.test(decision.reportSha256)) return false;
  if (typeof decision.reportPath !== 'string' || decision.reportPath.length === 0) return false;
  if (!isIsoTimestamp(decision.reviewedAt)) return false;
  if (decision.dimensions === null || typeof decision.dimensions !== 'object' || Array.isArray(decision.dimensions)) {
    return false;
  }
  return DIMENSIONS.every((dim) => VERDICTS.includes(decision.dimensions[dim]));
}

export function isLegitimatelyPromotedLedgerEntry(entry, candidate) {
  if (candidate?.publication !== 'released') return false;
  if (typeof candidate.contentDigest !== 'string' || !SHA256.test(candidate.contentDigest)) return false;
  if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) return false;
  if (candidate.contentDigest !== entry.contentDigest) return false;
  if (entry.sourceAuthentication?.status !== 'UNRESOLVED') return false;
  if (entry.rights?.status !== 'UNRESOLVED') return false;
  if (!Array.isArray(entry.aiVerification) || entry.aiVerification.length === 0) return false;
  if (!entry.aiVerification.every(isValidLedgerDecision)) return false;

  const latest = entry.aiVerification.at(-1);
  if (latest.reviewedDigest !== candidate.contentDigest || latest.decision !== 'approved') return false;
  return DIMENSIONS.every((dim) => ['PASS', 'NOT_APPLICABLE'].includes(latest.dimensions[dim]));
}

export function isLegitimatelyRevisedFromHistoricalDigest(entry, historicalItem, candidate) {
  if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) return false;
  if (historicalItem === null || typeof historicalItem !== 'object' || Array.isArray(historicalItem)) return false;
  if (candidate !== null && typeof candidate === 'object' && typeof candidate.candidateId === 'string' && entry.starId !== candidate.candidateId) {
    return false;
  }
  if (typeof historicalItem.token === 'string' && entry.starId !== historicalItem.token) return false;
  for (const key of ['contentDigest', 'sourceRevision', 'editorialVersion']) {
    if (typeof historicalItem[key] !== 'string' || !SHA256.test(historicalItem[key])) return false;
    if (typeof entry[key] !== 'string' || !SHA256.test(entry[key])) return false;
  }
  if (entry.sourceRevision !== historicalItem.sourceRevision) return false;
  if (entry.contentDigest === historicalItem.contentDigest) return false;
  if (entry.editorialVersion === historicalItem.editorialVersion) return false;
  if (entry.sourceAuthentication?.status !== 'UNRESOLVED') return false;
  if (entry.rights?.status !== 'UNRESOLVED') return false;
  if (!Array.isArray(entry.aiVerification) || entry.aiVerification.length === 0) return false;
  if (!entry.aiVerification.every(isValidLedgerDecision)) return false;
  const motivatingRejection = entry.aiVerification.find(
    (decision) => decision.decision === 'rejected' && decision.reviewedDigest === historicalItem.contentDigest,
  );
  if (!motivatingRejection) return false;
  if (candidate?.publication === 'released') {
    if (!isLegitimatelyPromotedLedgerEntry(entry, candidate)) return false;
    const latest = entry.aiVerification.at(-1);
    return Date.parse(latest.reviewedAt) >= Date.parse(motivatingRejection.reviewedAt);
  }
  if (candidate?.publication === 'withheld') {
    if (candidate.contentDigest !== undefined && candidate.contentDigest !== entry.contentDigest) return false;
    return !entry.aiVerification.some(
      (decision) => decision.decision === 'approved' && decision.reviewedDigest === entry.contentDigest,
    );
  }
  return false;
}

export function verifyLiveV3ReleaseIntegrity({
  root,
  v3Text,
  ledText,
  baselineMetrics,
  isDefaultLiveRead = false,
}) {
  if (typeof v3Text !== 'string' || typeof ledText !== 'string') {
    throw new Error('LIVE_V3_INPUT_INVALID');
  }
  const v3 = JSON.parse(v3Text);
  const led = JSON.parse(ledText);

  if (v3?.schema !== V3_ARTIFACT_SCHEMA || v3.policy !== RELEASE_POLICY || !Array.isArray(v3.candidates)) {
    throw new Error('LIVE_V3_ARTIFACT_SCHEMA');
  }
  if (
    led?.schema !== AI_RELEASE_LEDGER_SCHEMA
    || typeof led.policy !== 'string'
    || !led.policy.includes(RELEASE_POLICY)
    || !Array.isArray(led.entries)
  ) {
    throw new Error('LIVE_V3_LEDGER_SCHEMA');
  }
  if (v3.derivedFrom?.aiLedgerSha256 !== sha256Hex(ledText)) {
    throw new Error('LIVE_V3_LEDGER_SHA_MISMATCH');
  }

  const released = v3.candidates.filter((c) => c?.publication === 'released');
  const withheld = v3.candidates.filter((c) => c?.publication === 'withheld');
  if (released.length + withheld.length !== v3.candidates.length) {
    throw new Error('LIVE_V3_CANDIDATE_PUBLICATION');
  }
  if (
    !Number.isSafeInteger(baselineMetrics?.v3TotalRegistered)
    || !Number.isSafeInteger(baselineMetrics?.v3Released)
    || !Number.isSafeInteger(baselineMetrics?.v3Withheld)
  ) {
    throw new Error('LIVE_V3_BASELINE_METRICS_INVALID');
  }
  if (v3.candidates.length < baselineMetrics.v3TotalRegistered) {
    throw new Error('LIVE_V3_TOTAL_REGRESSION');
  }
  if (released.length < baselineMetrics.v3Released) {
    throw new Error('LIVE_V3_RELEASED_REGRESSION');
  }
  if (withheld.length > baselineMetrics.v3Withheld + (v3.candidates.length - baselineMetrics.v3TotalRegistered)) {
    throw new Error('LIVE_V3_WITHHELD_INCREASE');
  }

  const entryByStarId = new Map();
  let totalDecisions = 0;
  let allLedgerDecisionsValid = true;
  for (const entry of led.entries) {
    if (typeof entry?.starId !== 'string' || entry.starId.length === 0 || entryByStarId.has(entry.starId)) {
      throw new Error('LIVE_V3_LEDGER_DUPLICATE_OR_INVALID_ENTRY');
    }
    if (entry.sourceAuthentication?.status !== 'UNRESOLVED' || entry.rights?.status !== 'UNRESOLVED') {
      throw new Error(`LIVE_V3_SOURCE_RIGHTS_DRIFT:${entry.starId}`);
    }
    entryByStarId.set(entry.starId, entry);
    if (!Array.isArray(entry.aiVerification)) {
      throw new Error(`LIVE_V3_LEDGER_DECISIONS_INVALID:${entry.starId}`);
    }
    for (const decision of entry.aiVerification) {
      if (!isValidLedgerDecision(decision)) allLedgerDecisionsValid = false;
      totalDecisions += 1;
    }
  }

  for (const candidate of released) {
    const entry = entryByStarId.get(candidate.candidateId);
    if (!isLegitimatelyPromotedLedgerEntry(entry, candidate)) {
      throw new Error(`LIVE_V3_UNVERIFIED_RELEASE:${candidate.candidateId}`);
    }
  }

  if (isDefaultLiveRead) {
    const { artifact: derived } = deriveV3Release(readV3Inputs(V3_LIBRARY, root), { now: Date.now() });
    if (!isDeepStrictEqual(derived, v3)) {
      throw new Error('LIVE_V3_DERIVATION_MISMATCH');
    }
  }

  return {
    ok: true,
    v3,
    led,
    released,
    withheld,
    totalDecisions,
    allLedgerDecisionsValid,
  };
}
