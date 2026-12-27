#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isLegitimatelyPromotedLedgerEntry, isLegitimatelyRevisedFromHistoricalDigest } from './liveReleaseInvariants.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

function parseArgs(argv) {
  let rootDir = REPO_ROOT;
  let readinessDir = null;
  let baselineRoot = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--root') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for --root');
      rootDir = path.resolve(val);
    } else if (arg === '--readiness-dir') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for --readiness-dir');
      readinessDir = path.resolve(val);
    } else if (arg === '--baseline-root') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for --baseline-root');
      baselineRoot = path.resolve(val);
    } else {
      throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }

  return {
    ROOT: rootDir,
    PKG_DIR: readinessDir ?? path.join(rootDir, 'docs/engineering/release-preparation/wave9-conditional-activation-readiness'),
    BASELINE_ROOT: baselineRoot ?? REPO_ROOT
  };
}

let ROOT;
let PKG_DIR;
let BASELINE_ROOT;
try {
  ({ ROOT, PKG_DIR, BASELINE_ROOT } = parseArgs(process.argv.slice(2)));
} catch (err) {
  console.error(`verify-wave9-readiness argument error: ${err.message}`);
  process.exit(2);
}

const RECORDS_DIR = path.join(ROOT, 'docs/planning/adoption/records-2026-12-27');
const PRIMARY_ANALYSIS = path.join(RECORDS_DIR, 'WAVE9-SCOPE006-LEVELC2-D4D5D7.primary-analysis.md');
const ADVERSARIAL_REVIEW = path.join(RECORDS_DIR, 'WAVE9-SCOPE006-LEVELC2-D4D5D7.adversarial-review.md');
const EXPECTED_ADV_AGENT_ID = 'a422dbb9fad995550';
const EXPECTED_ACTIVATION_LOCK = 'ACTIVATION_BLOCKED_PENDING_OWNER_GITHUB_DELEGATION_AND_TWO_PR_AUTHORITY_V2';

const REQUIRED_FILES = [
  path.join(PKG_DIR, 'ws01-mdc-levelc2-readiness.v1.json'),
  path.join(PKG_DIR, 'ws07-scope006-formation-matrix.v1.json'),
  path.join(PKG_DIR, 'ws08-f12-and-exp4-readiness.v1.json'),
  path.join(PKG_DIR, 'ws11-f5s1-and-ws12-d4d5d7-readiness.v1.json'),
  path.join(PKG_DIR, 'ws13-benchmark-and-editorial-hygiene.v1.json'),
  path.join(PKG_DIR, 'README.md'),
  PRIMARY_ANALYSIS,
  ADVERSARIAL_REVIEW,
  __filename
];

const errors = [];
const assert = (cond, msg) => {
  if (!cond) errors.push(msg);
};

const readLfRaw = (absPath) => {
  const buf = fs.readFileSync(absPath);
  assert(!buf.includes(0x0d), `CR byte detected (must be LF-only): ${absPath}`);
  return buf.toString('utf8');
};

const normalizeLf = (text) => text.replace(/\r\n|\r/g, '\n');

const sha256Lf = (absPath) => {
  const text = normalizeLf(fs.readFileSync(absPath, 'utf8'));
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
};

const decodeV3UnitId = (candidateId) => {
  if (typeof candidateId !== 'string' || !candidateId.startsWith('v3u-')) return null;
  return Buffer.from(candidateId.slice(4), 'base64url').toString('utf8');
};

// 1. Existence, LF-only, JSON parse, and hard governance locks
const parsed = {};
for (const file of REQUIRED_FILES) {
  assert(fs.existsSync(file), `Missing required file: ${file}`);
  if (!fs.existsSync(file)) continue;
  const text = readLfRaw(file);
  if (file.endsWith('.json')) {
    try {
      const obj = JSON.parse(text);
      parsed[path.basename(file)] = obj;
      assert(obj.status === 'INERT', `${path.basename(file)}: status must be INERT`);
      assert(obj.publication === 'WITHHELD', `${path.basename(file)}: publication must be WITHHELD`);
      assert(obj.editorialRelease === 'WITHHELD', `${path.basename(file)}: editorialRelease must be WITHHELD`);
      assert(obj.sourceAuthentication === 'UNRESOLVED', `${path.basename(file)}: sourceAuthentication must be UNRESOLVED`);
      assert(obj.rights === 'UNRESOLVED', `${path.basename(file)}: rights must be UNRESOLVED`);
      assert(obj.expertVerified === false, `${path.basename(file)}: expertVerified must be false`);
      assert(obj.claimedReleasedDelta === 0, `${path.basename(file)}: claimedReleasedDelta must be 0`);
      assert(obj.activationStatus === EXPECTED_ACTIVATION_LOCK, `${path.basename(file)}: activationStatus lock mismatch`);
      assert(!/\breq_[A-Za-z0-9]{6,}/.test(text), `${path.basename(file)}: contains suspicious req_* token`);
      assert(!/#issuecomment-\d+/.test(text), `${path.basename(file)}: contains fabricated #issuecomment- permalink`);
    } catch (e) {
      errors.push(`Invalid JSON in ${file}: ${e.message}`);
    }
  } else {
    assert(!/\breq_[A-Za-z0-9]{6,}/.test(text), `${path.basename(file)}: contains suspicious req_* token`);
    assert(!/#issuecomment-\d+/.test(text), `${path.basename(file)}: contains fabricated #issuecomment- permalink`);
  }
}

// Primary analysis explicit non-decision markers
let primaryAnalysisText = '';
if (fs.existsSync(PRIMARY_ANALYSIS)) {
  primaryAnalysisText = readLfRaw(PRIMARY_ANALYSIS);
  assert(primaryAnalysisText.includes('NOT_A_DECISION_RECORD'), 'Primary analysis missing NOT_A_DECISION_RECORD');
  assert(primaryAnalysisText.includes('authorType: "AI_PRIMARY_ANALYSIS"'), 'Primary analysis missing authorType: "AI_PRIMARY_ANALYSIS"');
  assert(primaryAnalysisText.includes('ownerDecisionRecorded: false'), 'Primary analysis missing ownerDecisionRecorded: false');
}

// Paired adversarial review explicit non-decision markers & distinct AGENT_ID
if (fs.existsSync(ADVERSARIAL_REVIEW)) {
  const advText = readLfRaw(ADVERSARIAL_REVIEW);
  assert(advText.includes('NOT_A_DECISION_RECORD'), 'Adversarial review missing NOT_A_DECISION_RECORD');
  assert(advText.includes('authorType: "INDEPENDENT_ADVERSARIAL_REVIEW"'), 'Adversarial review missing authorType: "INDEPENDENT_ADVERSARIAL_REVIEW"');
  assert(advText.includes('ownerDecisionRecorded: false'), 'Adversarial review missing ownerDecisionRecorded: false');
  assert(advText.includes('claimedReleasedDelta: 0'), 'Adversarial review missing claimedReleasedDelta: 0');
  assert(advText.includes(EXPECTED_ACTIVATION_LOCK), 'Adversarial review missing activationStatus lock');
  const advAgentMatch = advText.match(/AGENT_ID:\*{0,2}\s*`?([a-z0-9_-]+)`?/i);
  assert(Boolean(advAgentMatch), 'Adversarial review missing AGENT_ID marker');
  if (advAgentMatch) {
    assert(advAgentMatch[1] === EXPECTED_ADV_AGENT_ID, `Adversarial review AGENT_ID mismatch (got ${advAgentMatch[1]}, expected ${EXPECTED_ADV_AGENT_ID})`);
    const paAgentMatch = primaryAnalysisText.match(/AGENT_ID:\*{0,2}\s*`?([a-z0-9_-]+)`?/i);
    if (paAgentMatch) {
      assert(paAgentMatch[1] !== advAgentMatch[1], 'Adversarial review AGENT_ID must be distinct from primary-analysis.md AGENT_ID');
    } else if (primaryAnalysisText) {
      assert(!primaryAnalysisText.includes(advAgentMatch[1]), 'Primary analysis must not share adversarial review AGENT_ID');
    }
  }
}

// 2. Verify WS01 counts & all 39 MDC-LEVELC/2 digests against live v3-release.v1.json + supportingLevelCCohorts.js
const v3Path = path.join(BASELINE_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json');
const v3 = JSON.parse(fs.readFileSync(v3Path, 'utf8'));
const liveReleasedCount = v3.candidates.filter((c) => c.publication === 'released').length;
const liveWithheldCount = v3.candidates.filter((c) => c.publication === 'withheld').length;
const candByUid = new Map(v3.candidates.map((c) => [decodeV3UnitId(c.candidateId), c]));

const slcMod = await import(pathToFileURL(path.join(BASELINE_ROOT, 'backend/src/knowledge/v3Release/supportingLevelCCohorts.js')).href);
const liveLedgerPath = path.join(BASELINE_ROOT, 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
const liveLedger = fs.existsSync(liveLedgerPath) ? JSON.parse(fs.readFileSync(liveLedgerPath, 'utf8')) : { entries: [] };
const ledgerByStarId = new Map((liveLedger.entries || []).map((e) => [e.starId, e]));
const liveSlcIds = new Set(slcMod.SUPPORTING_LEVELC_UNIT_IDS || []);
const liveByCell = new Map();
for (const c of v3.candidates) {
  const uid = decodeV3UnitId(c.candidateId);
  const m = uid?.match(/^P2:([^:]+:[^:]+):/);
  if (!m) continue;
  const cell = m[1];
  if (!liveByCell.has(cell)) liveByCell.set(cell, []);
  liveByCell.get(cell).push(liveSlcIds.has(uid));
}
let liveOverlappingSlcCount = 0;
for (const flags of liveByCell.values()) {
  if (flags.some(Boolean) && flags.some((f) => !f)) {
    liveOverlappingSlcCount += flags.filter(Boolean).length;
  }
}

const ws01 = parsed['ws01-mdc-levelc2-readiness.v1.json'];
if (ws01) {
  assert(Array.isArray(ws01.overlappingCards39) && ws01.overlappingCards39.length === 39, 'WS01 must contain exactly 39 overlapping cards');
  assert(ws01.counts?.supportingLevelCTotal === liveSlcIds.size, `WS01 supportingLevelCTotal mismatch (got ${ws01.counts?.supportingLevelCTotal}, live ${liveSlcIds.size})`);
  assert(ws01.counts?.overlappingTotal === liveOverlappingSlcCount, `WS01 overlappingTotal mismatch (got ${ws01.counts?.overlappingTotal}, live ${liveOverlappingSlcCount})`);

  let shadowed = 0;
  let exp4 = 0;
  let totalGt600 = 0;
  let bodyGt600 = 0;
  let bodyLe600 = 0;
  for (const card of (ws01.overlappingCards39 || [])) {
    if (card.overlapGroup === 'SHADOWED') shadowed += 1;
    if (card.overlapGroup === 'EXP_4') exp4 += 1;
    if (card.wordCount > 600) totalGt600 += 1;
    if (card.bodyWordCount > 600) bodyGt600 += 1;
    else bodyLe600 += 1;
    const live = candByUid.get(card.unitId);
    assert(Boolean(live), `WS01 live candidate missing for ${card.unitId}`);
    if (live) {
      const hasPhrase = JSON.stringify(live.publicContent || {}).includes('không ghi câu luận trực tiếp');
      if (card.contentDigest === live.contentDigest) {
        assert(card.hasKhongGhiCauLuanTrucTiep === hasPhrase, `WS01 phrase flag mismatch for ${card.unitId}`);
      } else {
        const ledgerEntry = ledgerByStarId.get(live.candidateId);
        const qaPath = path.join(BASELINE_ROOT, `docs/knowledge/releases/v3-interpretation-units/qa-findings/${live.candidateId}-${card.contentDigest.slice(0, 12)}-qa1.json`);
        let hasMatchingQa = false;
        if (fs.existsSync(qaPath)) {
          const qa = JSON.parse(fs.readFileSync(qaPath, 'utf8'));
          hasMatchingQa = qa?.starId === live.candidateId && qa?.reviewedDigest === card.contentDigest && qa?.verdict === 'defect_confirmed';
        }
        assert(
          isLegitimatelyRevisedFromHistoricalDigest(ledgerEntry, card, live)
            || (hasMatchingQa && isLegitimatelyPromotedLedgerEntry(ledgerEntry, live)),
          `WS01 contentDigest mismatch for ${card.unitId}`
        );
        assert(hasPhrase === false, `WS01 revised ${card.unitId} must not retain "không ghi câu luận trực tiếp"`);
      }
    }
  }
  assert(shadowed === 37 && exp4 === 2, `WS01 group split must be 37 shadowed + 2 EXP_4 (got ${shadowed}+${exp4})`);
  assert(totalGt600 === 39 && bodyGt600 === 6 && bodyLe600 === 33, `WS01 600-word split mismatch (total>600=${totalGt600}, body>600=${bodyGt600}, body<=600=${bodyLe600})`);
  assert(ws01.counts?.overlappingTotalWordCountGt600 === totalGt600, 'WS01 counts.overlappingTotalWordCountGt600 mismatch');
  assert(ws01.counts?.overlappingBodyWordCountGt600 === bodyGt600, 'WS01 counts.overlappingBodyWordCountGt600 mismatch');
  assert(ws01.counts?.overlappingBodyWordCountLe600 === bodyLe600, 'WS01 counts.overlappingBodyWordCountLe600 mismatch');
  // Snapshot invariant from w9-prose-hygiene.json (847 stratum = 839 supporting + 8 major derived; 847 - 37 - 2 = 808)
  assert(ws01.counts?.nonOverlappingLevelCStratumCount === 808, 'WS01 nonOverlappingLevelCStratumCount snapshot invariant must be 808');
  assert(ws01.consumers?.extraConsumersMissedByChecklist?.length === 3, 'WS01 must list 3 extra missed consumers');
}

// 3. Verify all 29 Scope-006 canonicalDefDigests & scope006-formation-decisions.v2.json SHA-256
const s6Path = path.join(BASELINE_ROOT, 'docs/planning/adoption/contracts-2026-12-16/scope006-formation-decisions.v2.json');
const liveS6Sha = sha256Lf(s6Path);
const ws07 = parsed['ws07-scope006-formation-matrix.v1.json'];
if (ws07) {
  assert(ws07.scope006Contract?.lfSha256 === liveS6Sha, 'WS07 scope006-formation-decisions.v2.json SHA-256 mismatch');
  assert(Array.isArray(ws07.formations29) && ws07.formations29.length === 29, 'WS07 must contain exactly 29 formations');

  const defsMod = await import(pathToFileURL(path.join(BASELINE_ROOT, 'backend/src/knowledge/semantics/formationsV3/definitions.js')).href);
  const catV1 = await import(pathToFileURL(path.join(BASELINE_ROOT, 'backend/src/knowledge/semantics/formationsV3/catalogV1.js')).href);
  const catV2 = await import(pathToFileURL(path.join(BASELINE_ROOT, 'backend/src/knowledge/semantics/formationsV3/catalogV2.js')).href);
  const catW1 = await import(pathToFileURL(path.join(BASELINE_ROOT, 'backend/src/knowledge/semantics/formationsV3/catalogW1.js')).href);
  const catW1Ext = await import(pathToFileURL(path.join(BASELINE_ROOT, 'backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js')).href);

  const defById = new Map();
  for (const mod of [catV1, catV2, catW1, catW1Ext]) {
    for (const v of Object.values(mod)) {
      if (Array.isArray(v)) {
        for (const d of v) {
          if (d && typeof d === 'object' && d.definitionId && !defById.has(d.definitionId)) {
            defById.set(d.definitionId, d);
          }
        }
      }
    }
  }

  let catB = 0;
  let catC = 0;
  for (const f of (ws07.formations29 || [])) {
    if (f.category === 'CAT_B') catB += 1;
    if (f.category === 'CAT_C') catC += 1;
    const def = defById.get(f.definitionId);
    assert(Boolean(def), `WS07 missing live definition ${f.definitionId}`);
    if (def) {
      const liveDigest = defsMod.canonicalDefDigest(def);
      assert(f.definitionDigest === liveDigest, `WS07 canonicalDefDigest mismatch for ${f.formationId} (${f.definitionId})`);
    }
  }
  assert(catB === 15 && catC === 14, `WS07 category split must be 15 CAT_B + 14 CAT_C (got ${catB}+${catC})`);
  assert(ws07.counts?.ceilingAllEligible === 38, 'WS07 ceilingAllEligible must be 38');
  assert(ws07.counts?.ceilingCatBOnly === 25, 'WS07 ceilingCatBOnly must be 25');
}

// 4. Verify WS08 REVISIONS-48.staged.json SHA-256 & open/parse ALL 12 staged editorial reports
const rev48Path = path.join(BASELINE_ROOT, 'docs/engineering/release-preparation/phase5d1-ws2-rejected-successors/REVISIONS-48.staged.json');
const liveRev48Sha = sha256Lf(rev48Path);
let stagedReportsVerified = 0;
let stagedReqHits = 0;
const ws08 = parsed['ws08-f12-and-exp4-readiness.v1.json'];
if (ws08) {
  assert(ws08.revisions48Staged?.lfSha256 === liveRev48Sha, 'WS08 REVISIONS-48.staged.json SHA-256 mismatch');
  const d10 = path.join(BASELINE_ROOT, 'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/staged-editorial-reviews');
  const d2 = path.join(BASELINE_ROOT, 'docs/engineering/release-preparation/phase5d1-ws2-rejected-successors/staged-r1-reviews');
  const liveBase10 = fs.readdirSync(d10).filter((f) => f.endsWith('.json')).length;
  const liveR1 = fs.readdirSync(d2).filter((f) => f.endsWith('.json')).length;
  assert(liveBase10 === 10 && liveR1 === 2, `Expected 10 base + 2 +r1 staged reports on disk (got ${liveBase10}+${liveR1})`);

  const reports = ws08.stagedEditorialAudit?.reports || [];
  assert(reports.length === 12, 'WS08 must list exactly 12 staged editorial reports');

  const uniqSessions = new Set();
  for (const r of reports) {
    const dir = r.batch === 'PR1109_BASE10' ? d10 : (r.batch === 'WS2_R1_2' ? d2 : null);
    assert(Boolean(dir), `WS08 report ${r.file}: unknown batch ${r.batch}`);
    if (!dir) continue;
    const reportPath = path.join(dir, r.file);
    assert(fs.existsSync(reportPath), `WS08 staged report missing on disk: ${reportPath}`);
    if (!fs.existsSync(reportPath)) continue;

    const rawText = normalizeLf(fs.readFileSync(reportPath, 'utf8'));
    const actualSha = crypto.createHash('sha256').update(rawText, 'utf8').digest('hex');
    assert(actualSha === r.reportLfSha256, `WS08 reportLfSha256 mismatch for ${r.file} (got ${actualSha}, expected ${r.reportLfSha256})`);

    const reqMatch = rawText.match(/\breq_[A-Za-z0-9]{6,}/);
    if (reqMatch) {
      stagedReqHits += 1;
      assert(false, `WS08 staged report ${r.file} contains suspicious req_* token: ${reqMatch[0]}`);
    }

    try {
      const reportObj = JSON.parse(rawText);
      const decodedUnitId = decodeV3UnitId(reportObj.starId);
      assert(decodedUnitId === r.unitId, `WS08 report ${r.file}: starId decodes to ${decodedUnitId}, expected ${r.unitId}`);
      assert(reportObj.profileId === r.profileId, `WS08 report ${r.file}: profileId mismatch`);
      assert(reportObj.model === r.model, `WS08 report ${r.file}: model mismatch`);
      assert(reportObj.decision === r.decision, `WS08 report ${r.file}: decision mismatch`);
      assert(reportObj.reviewedAt === r.reviewedAt, `WS08 report ${r.file}: reviewedAt mismatch`);
      const pe = String(reportObj.provenanceEvidence || '');
      assert(Boolean(r.reviewerSessionId) && pe.includes(r.reviewerSessionId), `WS08 report ${r.file}: reviewerSessionId ${r.reviewerSessionId} not found in provenanceEvidence`);
      if (r.reviewerSessionId) uniqSessions.add(r.reviewerSessionId);
      stagedReportsVerified += 1;
    } catch (e) {
      errors.push(`Invalid JSON in staged report ${reportPath}: ${e.message}`);
    }
  }

  assert(stagedReportsVerified === 12, `WS08 must parse & verify all 12 staged reports on disk (got ${stagedReportsVerified})`);
  assert(uniqSessions.size === 12, `WS08 reviewer sessions must be 12/12 disjoint (got ${uniqSessions.size})`);
  assert(ws08.stagedEditorialAudit?.disjointSessionsConfirmed === true, 'WS08 disjointSessionsConfirmed must be true');
  assert(stagedReqHits === 0, `WS08 staged reports must have 0 req_* hits (got ${stagedReqHits})`);
  assert(ws08.liveV3ReqIdAudit?.reportsWithReqPrefixTotal === 0, 'WS08 reportsWithReqPrefixTotal must match live disk (0)');
  assert(ws08.liveV3ReqIdAudit?.reportsWithReqPrefixCarbonHigh === 0, 'WS08 reportsWithReqPrefixCarbonHigh must match live disk (0)');
}

// 5. Verify FORBIDDEN_PUBLIC_LEAK_KEYS (29) & regex count (7) match live m6m7ConsistencyAuditor.js
const audPath = path.join(BASELINE_ROOT, 'backend/private/integrationHub/m6m7ConsistencyAuditor.js');
const audText = normalizeLf(fs.readFileSync(audPath, 'utf8'));
const leakBlock = audText.match(/export const FORBIDDEN_PUBLIC_LEAK_KEYS = Object\.freeze\(\[([\s\S]*?)\]\);/);
const liveLeakKeys = leakBlock ? [...leakBlock[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];
const regexBlock = audText.match(/export const FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS = Object\.freeze\(\[([\s\S]*?)\]\);/);
const liveRegexes = regexBlock ? regexBlock[1].split('\n').map((l) => l.trim()).filter((l) => l.startsWith('/')) : [];

const ws11 = parsed['ws11-f5s1-and-ws12-d4d5d7-readiness.v1.json'];
if (ws11) {
  const aud = ws11.d4d5d7Readiness?.m6m7ConsistencyAuditor;
  assert(liveLeakKeys.length === 29, `Live FORBIDDEN_PUBLIC_LEAK_KEYS expected 29 (got ${liveLeakKeys.length})`);
  assert(liveRegexes.length === 7, `Live FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS expected 7 (got ${liveRegexes.length})`);
  assert(aud?.forbiddenPublicLeakKeysCount === liveLeakKeys.length, 'WS11/12 leak key count mismatch');
  assert(aud?.forbiddenSchemaRegexCount === liveRegexes.length, 'WS11/12 leak regex count mismatch');
  assert(ws11.d4d5d7Readiness?.temporalParityGapsVsPost1144ReadingLayers?.length === 3, 'WS11/12 must document 3 temporal parity gaps');
  const w2Pins = JSON.parse(fs.readFileSync(path.join(BASELINE_ROOT, 'backend/src/knowledge/semantics/interpretationV3/wave2-overlay-reviewed-pins.v1.json'), 'utf8'));
  assert(ws11.gate3AF5S1?.pinsDigest === w2Pins.pinsDigest, 'WS11/12 F5-S1 pinsDigest mismatch');
}

// 6. Verify WS13 hygiene & Level-C math against live disk where feasible
const hygieneScriptPath = path.join(BASELINE_ROOT, 'scripts/release/check-v3-prose-hygiene.mjs');
const hygieneScriptText = normalizeLf(fs.readFileSync(hygieneScriptPath, 'utf8'));
const allowBlock = hygieneScriptText.match(/ALLOWLIST\s*=\s*Object\.freeze\(\{([\s\S]*?)\}\);/);
const liveAllowlistKeys = allowBlock ? [...allowBlock[1].matchAll(/'(v3u-[^']+)'/g)].map((m) => m[1]) : [];

const swcPath = path.join(BASELINE_ROOT, 'backend/test/stratifiedWitnessCorpus.test.mjs');
const swcText = normalizeLf(fs.readFileSync(swcPath, 'utf8'));
const liveWitnessCount = (swcText.match(/^\s*\{\s*id:/gm) || []).length;

const ws13 = parsed['ws13-benchmark-and-editorial-hygiene.v1.json'];
if (ws13) {
  // Immutable Wave-9/11 snapshot invariants for WS13 (1255 total, 1236 baseline -> 1246 post-Stage-1A+1B)
  assert(ws13.proseHygiene?.counts?.totalCandidates === 1255, `WS13 snapshot totalCandidates must be 1255 (got ${ws13.proseHygiene?.counts?.totalCandidates})`);
  assert(v3.candidates.length >= 1255, `Live v3 totalCandidates regressed below 1255 (got ${v3.candidates.length})`);
  assert(ws13.proseHygiene?.counts?.released === 1236, `WS13 snapshot released must be 1236 (got ${ws13.proseHygiene?.counts?.released})`);
  assert(ws13.proseHygiene?.counts?.withheld === 19, `WS13 snapshot withheld must be 19 (got ${ws13.proseHygiene?.counts?.withheld})`);
  // Live BASELINE_ROOT check: monotonic post-Stage-1A+1B advancement (>= 1246 released)
  assert(liveReleasedCount + liveWithheldCount === v3.candidates.length, `Live released+withheld mismatch (${liveReleasedCount}+${liveWithheldCount} !== ${v3.candidates.length})`);
  const EXPECTED_STAGE1A_UNITS = Object.freeze([
    'P2:thai_am:quan_loc:1',
    'P2:that_sat:quan_loc:1',
    'P2M3:pha_quan:menh:25',
    'P2M3:pha_quan:menh:26',
    'P2M3:pha_quan:menh:27',
    'P2M3:pha_quan:menh:28',
    'P2M3:pha_quan:menh:29'
  ]);
  const EXPECTED_STAGE1B_UNITS = Object.freeze([
    'P2:huu_bat:menh:2',
    'P2:huu_bat:menh:3',
    'P2:ta_phu:no_boc:2'
  ]);
  const stage1AUnits = ws08?.stagedEditorialAudit?.stage1ANonExp4UniqueUnits;
  const stage1BUnits = ws08?.stagedEditorialAudit?.stage1BExp4UniqueUnits;
  assert(Array.isArray(stage1AUnits) && stage1AUnits.length === 7, `WS08 stage1ANonExp4UniqueUnits must have 7 units (got ${stage1AUnits?.length})`);
  assert(Array.isArray(stage1BUnits) && stage1BUnits.length === 3, `WS08 stage1BExp4UniqueUnits must have 3 units (got ${stage1BUnits?.length})`);
  assert(
    Array.isArray(stage1AUnits) && [...stage1AUnits].sort().join(',') === [...EXPECTED_STAGE1A_UNITS].sort().join(','),
    'WS08 stage1ANonExp4UniqueUnits membership mismatch'
  );
  assert(
    Array.isArray(stage1BUnits) && [...stage1BUnits].sort().join(',') === [...EXPECTED_STAGE1B_UNITS].sort().join(','),
    'WS08 stage1BExp4UniqueUnits membership mismatch'
  );
  assert(new Set([...EXPECTED_STAGE1A_UNITS, ...EXPECTED_STAGE1B_UNITS]).size === 10, 'Stage-1A and Stage-1B sets must be disjoint');
  if (liveReleasedCount === 1236) {
    assert(liveWithheldCount === 19, 'Pre-Stage-1A baseline must have 19 withheld');
    for (const u of [...EXPECTED_STAGE1A_UNITS, ...EXPECTED_STAGE1B_UNITS]) {
      assert(candByUid.get(u)?.publication === 'withheld', `Pre-Stage-1A baseline must keep ${u} withheld`);
    }
  } else if (liveReleasedCount === 1243) {
    assert(liveWithheldCount === 12, 'Stage-1A live release must have 12 withheld');
    for (const u of EXPECTED_STAGE1A_UNITS) {
      assert(candByUid.get(u)?.publication === 'released', `Stage-1A live release must release ${u}`);
    }
    for (const u of EXPECTED_STAGE1B_UNITS) {
      assert(candByUid.get(u)?.publication === 'withheld', `Stage-1A live release must keep EXP-4 unit ${u} withheld`);
    }
  } else if (liveReleasedCount >= 1246) {
    for (const u of [...EXPECTED_STAGE1A_UNITS, ...EXPECTED_STAGE1B_UNITS]) {
      assert(candByUid.get(u)?.publication === 'released', `Post-Stage-1A+1B live release must keep ${u} released`);
    }
  } else {
    assert(false, `Unexpected liveReleasedCount ${liveReleasedCount} (expected 1236, 1243, or >= 1246)`);
  }
  assert(liveAllowlistKeys.length <= ws13.proseHygiene?.counts?.allowlistedUnits, `Live prose-hygiene allowlist grew beyond WS13 snapshot (live ${liveAllowlistKeys.length} > snapshot ${ws13.proseHygiene?.counts?.allowlistedUnits})`);
  assert(ws13.proseHygiene?.uniqueOffendingUnits === ws13.proseHygiene?.counts?.allowlistedUnits, `WS13 uniqueOffendingUnits mismatch (got ${ws13.proseHygiene?.uniqueOffendingUnits}, allowlisted ${ws13.proseHygiene?.counts?.allowlistedUnits})`);
  assert(ws13.levelCMath?.supportingLevelCCohortsTotal === liveSlcIds.size, `WS13 supportingLevelCCohortsTotal mismatch (got ${ws13.levelCMath?.supportingLevelCCohortsTotal}, live ${liveSlcIds.size})`);
  assert(ws13.levelCMath?.levelCStratumTotal - ws13.levelCMath?.shadowedByExplicit - ws13.levelCMath?.exp4Overlap === ws13.levelCMath?.nonOverlappingLevelCCards, 'WS13 Level-C arithmetic mismatch');
  assert(ws13.benchmarksAndWitnesses?.stratifiedWitnessCorpus?.witnessCount === liveWitnessCount, `WS13 witnessCount mismatch (got ${ws13.benchmarksAndWitnesses?.stratifiedWitnessCorpus?.witnessCount}, live ${liveWitnessCount})`);
  // Immutable snapshot invariants (from w9-prose-hygiene.json)
  assert(ws13.levelCMath?.levelCStratumTotal === 847, 'WS13 snapshot invariant levelCStratumTotal must be 847');
  assert(ws13.levelCMath?.nonOverlappingLevelCCards === 808, 'WS13 snapshot invariant nonOverlappingLevelCCards must be 808');
}

if (errors.length > 0) {
  console.error(`verify-wave9-readiness FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(JSON.stringify({
  ok: true,
  filesChecked: REQUIRED_FILES.length,
  root: ROOT,
  readinessDir: PKG_DIR,
  baselineRoot: BASELINE_ROOT,
  liveDiskVerified: {
    v3ReleaseCandidates: v3.candidates.length,
    v3ReleaseReleased: liveReleasedCount,
    v3ReleaseWithheld: liveWithheldCount,
    supportingLevelCUnits: liveSlcIds.size,
    ws01OverlappingCards: liveOverlappingSlcCount,
    ws07FormationsVerified: 29,
    ws07Scope006Sha256: liveS6Sha,
    ws08Revisions48Sha256: liveRev48Sha,
    ws08StagedReportsParsedAndShaVerified: stagedReportsVerified,
    ws08StagedReportsDisjoint: 12,
    ws08StagedReqPrefixHits: stagedReqHits,
    m6m7LeakKeys: liveLeakKeys.length,
    m6m7LeakRegexes: liveRegexes.length,
    ws13HygieneAllowlistKeys: liveAllowlistKeys.length,
    ws13WitnessCorpusCount: liveWitnessCount,
    adversarialReviewAgentId: EXPECTED_ADV_AGENT_ID
  },
  snapshotInvariants: {
    w9ProseHygieneLevelCStratumTotal: 847,
    w9ProseHygieneNonOverlappingLevelCCards: 808
  }
}, null, 2));
