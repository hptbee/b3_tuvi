// Phase B1-B2 Major-Star Completion (155 -> 168/168 = 100% Major-Star contextual coverage) verification suite.
// Verifies all 13 independently approved carbon-high-editorial releases (5 explicit MDC-CT13/1 + 8 clean-room
// MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01), 168/168 live Major cell closure, real ENGINE_CAST positive/negative/
// excluded/unresolved/fail-closed controls, explicit_rule > derived_rule suppression, clean-room/prose hygiene,
// and live HTTP POST /api/released-interpretations/v3 serving.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { PHASE13_R52_UNIT_IDS } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { readV3Text, readV3Inputs, V3_LIBRARY } from '../scripts/buildV3Release.mjs';
import {
  createV3Interpreter,
  defaultV3Release,
  loadPublishedDomainAuthority,
  V3_DOMAIN_AUTHORITY_BASE,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import {
  MAJOR_CT13_EXPLICIT_UNIT_IDS,
  MAJOR_COMPLETION_COHORTS,
  MAJOR_LEVELC_DERIVED_UNIT_IDS,
  MAJOR_COMPLETION_UNIT_IDS,
  MAJOR_COMPLETION_CONTENT_DIGESTS,
} from '../src/knowledge/v3Release/majorCompletionCohorts.js';
import { V3_RECORD_IDS, SUPPORTING_J1_SUP_P13F_UNIT_IDS, tokenOf, validPublicContent, servedTexts } from '../src/knowledge/v3Release/v3Content.js';
import { textRegressionReasons } from '../src/knowledge/stars/aiReleasePolicy.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { normalizedChartOf } from '../src/routes/contextualRoutes.js';
import { createApp } from '../src/app.js';
import { V3_COMMITTED_RELEASED_DIGESTS, V3_COMMITTED_RUNTIME_RELEASED_COUNT } from './fixtures/v3CommittedRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readV3Text(root, p);

const MAJOR_STAR_IDS = Object.freeze([
  'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh',
  'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong',
  'that_sat', 'pha_quan',
]);
const PALACE_IDS = Object.freeze([
  'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
  'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
]);
const MAJOR_SET = new Set(MAJOR_STAR_IDS);

const RAW_RELEASE = JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
const { packet: RAW_PACKET } = readV3Inputs(V3_LIBRARY, root);
const PACKET_RECORDS = new Map(JSON.parse(RAW_PACKET).records.map((r) => [r.definition.unitId, r]));

const CAP_LIVE = loadPublishedDomainAuthority(root);
const CAP_V1_ONLY = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);

// Build each executor once so all tests share compiled/prepared state cleanly.
const EXEC_LIVE = createPublishedP2Executor(root, { capability: CAP_LIVE });
const EXEC_V1 = createPublishedP2Executor(root, { capability: CAP_V1_ONLY });
const EXEC_NONE = createPublishedP2Executor(root, { capability: null });

function recordFor(unitId) {
  const rec = PACKET_RECORDS.get(unitId);
  assert.ok(rec, `missing packet record for ${unitId}`);
  return {
    ...structuredClone(rec),
    candidateId: tokenOf(unitId),
    servedUnder: rec.editorialDefinition.servedUnder,
  };
}

const EXPLICIT_WITNESSES = Object.freeze([
  {
    unitId: 'P2:thai_duong:huynh_de:1',
    starId: 'thai_duong',
    palaceId: 'huynh_de',
    pos: { year: 1971, month: 1, day: 22, hour: 12, gender: 1, name: '' },
    neg: { year: 1975, month: 1, day: 1, hour: 0, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thai_duong:tu_tuc:1',
    starId: 'thai_duong',
    palaceId: 'tu_tuc',
    pos: { year: 1971, month: 4, day: 22, hour: 12, gender: 1, name: '' },
    neg: { year: 1971, month: 11, day: 16, hour: 0, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thai_duong:tat_ach:2',
    starId: 'thai_duong',
    palaceId: 'tat_ach',
    pos: { year: 1971, month: 3, day: 28, hour: 0, gender: 1, name: '' },
    neg: { year: 1975, month: 1, day: 1, hour: 0, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thai_am:phu_the:1',
    starId: 'thai_am',
    palaceId: 'phu_the',
    pos: { year: 1973, month: 4, day: 16, hour: 0, gender: 1, name: '' },
    neg: { year: 1975, month: 4, day: 18, hour: 0, gender: 1, name: '' },
  },
  {
    unitId: 'P2:liem_trinh:thien_di:1',
    starId: 'liem_trinh',
    palaceId: 'thien_di',
    pos: { year: 1974, month: 9, day: 4, hour: 12, gender: 1, name: '' },
    neg: { year: 1975, month: 1, day: 1, hour: 0, gender: 1, name: '' },
  },
]);

const DERIVED_WITNESSES = Object.freeze([
  {
    unitId: 'P2:that_sat:tai_bach:1',
    starId: 'that_sat',
    palaceId: 'tai_bach',
    pos: { year: 1975, month: 1, day: 4, hour: 4, gender: 1 },
    neg: { year: 1975, month: 1, day: 1, hour: 0, gender: 1 },
  },
  {
    unitId: 'P2:thien_luong:phuc_duc:1',
    starId: 'thien_luong',
    palaceId: 'phuc_duc',
    pos: { year: 1975, month: 1, day: 1, hour: 4, gender: 1 },
    neg: { year: 1975, month: 1, day: 1, hour: 0, gender: 1 },
  },
  {
    unitId: 'P2:that_sat:dien_trach:1',
    starId: 'that_sat',
    palaceId: 'dien_trach',
    pos: { year: 1975, month: 1, day: 1, hour: 4, gender: 1 },
    neg: { year: 1975, month: 1, day: 1, hour: 0, gender: 1 },
  },
  {
    unitId: 'P2:tham_lang:tat_ach:1',
    starId: 'tham_lang',
    palaceId: 'tat_ach',
    pos: { year: 1975, month: 1, day: 1, hour: 0, gender: 1 },
    neg: { year: 1975, month: 1, day: 1, hour: 4, gender: 1 },
  },
  {
    unitId: 'P2:thien_luong:tat_ach:1',
    starId: 'thien_luong',
    palaceId: 'tat_ach',
    pos: { year: 1975, month: 1, day: 4, hour: 4, gender: 1 },
    neg: { year: 1975, month: 1, day: 1, hour: 0, gender: 1 },
  },
  {
    unitId: 'P2:thien_dong:quan_loc:1',
    starId: 'thien_dong',
    palaceId: 'quan_loc',
    pos: { year: 1975, month: 1, day: 25, hour: 4, gender: 1 },
    neg: { year: 1975, month: 1, day: 1, hour: 0, gender: 1 },
  },
  {
    unitId: 'P2:thien_phu:thien_di:1',
    starId: 'thien_phu',
    palaceId: 'thien_di',
    pos: { year: 1975, month: 1, day: 25, hour: 12, gender: 1 },
    neg: { year: 1975, month: 1, day: 1, hour: 0, gender: 1 },
  },
  {
    unitId: 'P2:thien_phu:phu_the:1',
    starId: 'thien_phu',
    palaceId: 'phu_the',
    pos: { year: 1975, month: 1, day: 13, hour: 12, gender: 1 },
    neg: { year: 1975, month: 1, day: 1, hour: 0, gender: 1 },
  },
]);

// Accepted main 0f96d3ff contained exactly these historical 292 major
// completion identities. R52 adds 217 other major records (plus seven J1
// supporting records), and Phase 14B-1 adds 20 clean-slate CO1-NONNET
// successors; keep old review requirements, Phase 13 registrations, and
// Phase 14B-1 successors distinct.
const PHASE13_MAJOR_IDS = PHASE13_R52_UNIT_IDS.filter(id => !SUPPORTING_J1_SUP_P13F_UNIT_IDS.includes(id));
const PHASE13_MAJOR_SET = new Set(PHASE13_MAJOR_IDS);
const PHASE14B1_MAJOR_IDS = MAJOR_COMPLETION_COHORTS.find(c => c.cohortId === 'major-p14b1-co1-nonnet')?.unitIds ?? [];
const PHASE14B1_MAJOR_SET = new Set(PHASE14B1_MAJOR_IDS);
const PHASE14B2_MAJOR_IDS = MAJOR_COMPLETION_COHORTS.find(c => c.cohortId === 'major-p14b2-co1-nonnet')?.unitIds ?? [];
const PHASE14B2_MAJOR_SET = new Set(PHASE14B2_MAJOR_IDS);
const HISTORICAL_MAJOR_IDS = MAJOR_COMPLETION_UNIT_IDS.filter(id => !PHASE13_MAJOR_SET.has(id) && !PHASE14B1_MAJOR_SET.has(id) && !PHASE14B2_MAJOR_SET.has(id));
const rosterHash = ids => createHash('sha256').update(JSON.stringify([...ids].sort())).digest('hex');

test('all Phase B1-B2 + W12-3 + W13-1 + P8B-14 + P9C-K1 + P9C-K2 + P10E-M1 + P10E-M2 + P11B + P12B major-completion units have digest-bound carbon-high-editorial receipts, exact withheld holds, and zero host-path leaks', () => {
  assert.equal(HISTORICAL_MAJOR_IDS.filter(id => MAJOR_CT13_EXPLICIT_UNIT_IDS.includes(id)).length, 284);
  assert.equal(MAJOR_LEVELC_DERIVED_UNIT_IDS.length, 8);
  assert.equal(HISTORICAL_MAJOR_IDS.length, 292);
  assert.equal(rosterHash(HISTORICAL_MAJOR_IDS), '0b428c3be25397346bf86c9f7bfa02ce054204831a26ae9524f5700bc7e687c2');

  const byId = new Map(RAW_RELEASE.candidates.map((c) => [c.candidateId, c]));
  const reviewsDir = path.join(root, 'docs/knowledge/releases/v3-interpretation-units/ai-reviews');
  const LEAK_RE = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

  const P11B_REJECTED_WITHHELD = new Set([
    'P2:liem_trinh:tai_bach:4',
    'P2:liem_trinh:tai_bach:6',
    'P2:thien_co:quan_loc:5',
    'P2:cu_mon:quan_loc:5',
    'P2:thai_duong:phu_the:3',
    'P2:thien_phu:phuc_duc:3',
    'P2:thai_duong:phuc_duc:6',
    'P2:cu_mon:phuc_duc:4',
    'P2:thien_co:phuc_duc:4',
  ]);

  const remediatedReleasedDigests = {
    'P2:thai_duong:huynh_de:1': '38770f700f95e3ecfb7c4c40abb7d29b5d5d1647bb5423cb62b6618ac0c5769b',
    'P2:thai_duong:tu_tuc:1': '331d3c23f9f22d43523135743fe3e55d40dd2880beb348ab9e41d3b2333829b8',
    'P2:thai_duong:tat_ach:2': '8f582f29439524e5f56a394287403088bc3379646cb5d41f65f830215b4557c0',
    'P2:thai_am:phu_the:1': 'b7f8598ec69d4c267f0d1af7e748d5398c3d2d1658ef184543a29457548e6381',
    'P2:vu_khuc:tai_bach:3': '36957d1ced72a0ed95a4d5759da908aff2e5cccd9f1961d3236824a539e0da4e',
    'P2:that_sat:tai_bach:1': 'e8efaa4a0922c0235fb74ae527c358c2cbb2284858737f8f6e1d57fd96da4ad8',
    'P2:thien_luong:phuc_duc:1': '6b1b8ff6c50ef51b9c7c5eb3d2d2aa190854b5ff0e9c125347a4b7e18396ca74',
    'P2:that_sat:dien_trach:1': '30728bf97d6b4273e32c272156926541e72d88bb9070669c873303d98cd4d111',
    'P2:tham_lang:tat_ach:1': '09f806c812f8142979f0911c7a0b651fdef9217de85f22dc3d1bb5272496f559',
    'P2:thien_luong:tat_ach:1': '3a5e0a696a95d51edf05d22f16eb760ea939b230f03642bf1661a41a88d036e8',
    'P2:thien_dong:quan_loc:1': '9768c0dbabfa02e7708b010570016aeeef1243b8ec107a8da54f5aec19520805',
    'P2:thien_phu:thien_di:1': 'bbe70b1615181d6dffa527e46efdd2357b7618e6d11c0ca1080beccbe2c6dac0',
    'P2:thien_phu:phu_the:1': 'bffa93fbc0f77f442cd9e5882b6ba3502ef18a63dca7fd7de0073d433df3a0f8',
    'P2:tu_vi:tai_bach:3': '3e00243383c3a13d79354e4b5abc85471a816ca0f39e1dd1bebbf74b872c2a9e',
    'P2:tham_lang:tu_tuc:3': 'd364198ab23385499dc106617d6e1c836141c5f3fdbacc027aa34851377bc3ef',
  };

  let releasedCompletionCount = 0;
  let withheldCompletionCount = 0;
  for (const unitId of HISTORICAL_MAJOR_IDS) {
    const tok = tokenOf(unitId);
    const digest = remediatedReleasedDigests[unitId] ?? MAJOR_COMPLETION_CONTENT_DIGESTS[unitId];
    const cand = byId.get(tok);
    assert.ok(cand, `${unitId} (${tok}) must exist in v3-release.v1.json`);
    if (unitId === 'P2:cu_mon:tat_ach:2' || P11B_REJECTED_WITHHELD.has(unitId)) {
      withheldCompletionCount += 1;
      assert.equal(cand.publication, 'withheld', `${unitId} was genuinely rejected and must stay WITHHELD`);
      assert.equal(Object.hasOwn(cand, 'publicContent'), false);
      const rejFile = path.join(reviewsDir, `${tok}-${digest.slice(0, 12)}.json`);
      assert.ok(fs.existsSync(rejFile), `rejected AI review report missing for ${unitId}`);
      const rejRaw = fs.readFileSync(rejFile, 'utf8');
      assert.equal(rejRaw.includes('\r\n'), false, `${unitId} review report must be LF-only`);
      assert.equal(LEAK_RE.test(rejRaw), false, `${unitId} review report leaked local host path`);
      const rejReport = JSON.parse(rejRaw);
      assert.equal(rejReport.decision, 'rejected');
      assert.equal(rejReport.profileId, 'carbon-high-editorial');
      assert.equal(rejReport.model, 'gemini-4-carbon-high');
      assert.equal(rejReport.reviewedDigest, digest);
      continue;
    }
    if (cand.publication === 'withheld') {
      // Atomically retired by a released CO1-NONNET successor in Phase 13
      withheldCompletionCount += 1;
      assert.equal(Object.hasOwn(cand, 'publicContent'), false);
      continue;
    }
    releasedCompletionCount += 1;
    assert.equal(cand.publication, 'released', `${unitId} must be RELEASED`);
    assert.equal(cand.contentDigest, digest, `${unitId} contentDigest must match pinned digest`);
    const pkt = PACKET_RECORDS.get(unitId);
    assert.ok(pkt, `${unitId} must exist in derived V3 packet`);
    assert.equal(pkt.contentDigest, digest, `${unitId} packet record digest must match released digest`);

    const reviewFile = path.join(reviewsDir, `${tok}-${digest.slice(0, 12)}.json`);
    assert.ok(fs.existsSync(reviewFile), `approved AI review report missing for ${unitId}`);
    const rawReport = fs.readFileSync(reviewFile, 'utf8');
    assert.equal(rawReport.includes('\r\n'), false, `${unitId} review report must be LF-only`);
    assert.equal(LEAK_RE.test(rawReport), false, `${unitId} review report leaked local host path`);
    const report = JSON.parse(rawReport);
    assert.equal(report.decision, 'approved');
    assert.equal(report.profileId, 'carbon-high-editorial');
    assert.equal(report.model, 'gemini-4-carbon-high');
    assert.equal(report.reviewedDigest, digest);
  }
  assert.equal(releasedCompletionCount + withheldCompletionCount, HISTORICAL_MAJOR_IDS.length);

  // Verify Phase 14B-1 Batch 4 (20 clean-slate CO1-NONNET successors): all 20 RELEASED with digest-bound carbon-high-editorial receipts
  assert.equal(PHASE14B1_MAJOR_IDS.length, 20);
  for (const unitId of PHASE14B1_MAJOR_IDS) {
    const tok = tokenOf(unitId);
    const digest = MAJOR_COMPLETION_CONTENT_DIGESTS[unitId];
    const cand = byId.get(tok);
    assert.ok(cand, `${unitId} (${tok}) must exist in v3-release.v1.json`);
    assert.equal(cand.publication, 'released', `Phase 14B-1 ${unitId} must be RELEASED`);
    assert.equal(cand.contentDigest, digest, `Phase 14B-1 ${unitId} contentDigest must match pinned digest`);
    const reviewFile = path.join(reviewsDir, `${tok}-${digest.slice(0, 12)}.json`);
    assert.ok(fs.existsSync(reviewFile), `approved AI review report missing for Phase 14B-1 ${unitId}`);
    const rawReport = fs.readFileSync(reviewFile, 'utf8');
    assert.equal(rawReport.includes('\r\n'), false, `Phase 14B-1 ${unitId} review report must be LF-only`);
    assert.equal(LEAK_RE.test(rawReport), false, `Phase 14B-1 ${unitId} review report leaked local host path`);
    const report = JSON.parse(rawReport);
    assert.equal(report.decision, 'approved');
    assert.equal(report.profileId, 'carbon-high-editorial');
    assert.equal(report.model, 'gemini-4-carbon-high');
    assert.equal(report.reviewedDigest, digest);
  }

  // Verify Phase 14B-2 Batch 5 (12 clean-slate CO1-NONNET successors): all 12 RELEASED with digest-bound carbon-high-editorial receipts
  assert.equal(PHASE14B2_MAJOR_IDS.length, 12);
  for (const unitId of PHASE14B2_MAJOR_IDS) {
    const tok = tokenOf(unitId);
    const digest = MAJOR_COMPLETION_CONTENT_DIGESTS[unitId];
    const cand = byId.get(tok);
    assert.ok(cand, `${unitId} (${tok}) must exist in v3-release.v1.json`);
    assert.equal(cand.publication, 'released', `Phase 14B-2 ${unitId} must be RELEASED`);
    assert.equal(cand.contentDigest, digest, `Phase 14B-2 ${unitId} contentDigest must match pinned digest`);
    const reviewFile = path.join(reviewsDir, `${tok}-${digest.slice(0, 12)}.json`);
    assert.ok(fs.existsSync(reviewFile), `approved AI review report missing for Phase 14B-2 ${unitId}`);
    const rawReport = fs.readFileSync(reviewFile, 'utf8');
    assert.equal(rawReport.includes('\r\n'), false, `Phase 14B-2 ${unitId} review report must be LF-only`);
    assert.equal(LEAK_RE.test(rawReport), false, `Phase 14B-2 ${unitId} review report leaked local host path`);
    const report = JSON.parse(rawReport);
    assert.equal(report.decision, 'approved');
    assert.equal(report.profileId, 'carbon-high-editorial');
    assert.equal(report.model, 'gemini-4-carbon-high');
    assert.equal(report.reviewedDigest, digest);
  }

  const liveActive = activeDecisions(CAP_LIVE);
  for (const d of [
    'MDC-CT13/1#OD-CT13-01',
    'MDC-CT13/1#OD-CT13-02',
    'MDC-CT13/1#OD-CT13-04',
    'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01',
  ]) {
    assert.ok(liveActive.has(d), `live authority must activate ${d}`);
    assert.ok(!activeDecisions(CAP_V1_ONLY).has(d), `V1-only authority must NOT activate ${d}`);
  }
});

test('Phase 13 major completion registrations are exactly 217 additive blank WITHHELD records with pinned source digests', () => {
  assert.equal(MAJOR_COMPLETION_UNIT_IDS.length, 541);
  assert.equal(MAJOR_CT13_EXPLICIT_UNIT_IDS.length, 533);
  assert.equal(MAJOR_LEVELC_DERIVED_UNIT_IDS.length, 8);
  assert.equal(PHASE13_MAJOR_IDS.length, 217);
  assert.equal(PHASE13_MAJOR_SET.size, 217);
  assert.equal(rosterHash(PHASE13_MAJOR_IDS), 'e95f4f4e938c1635bee3741b9492286cb24ae50099539f0fe5a11dc70680d190');
  assert.deepEqual(MAJOR_COMPLETION_UNIT_IDS.filter(id => PHASE13_MAJOR_SET.has(id)).sort(), [...PHASE13_MAJOR_IDS].sort());
  assert.equal(new Set(MAJOR_COMPLETION_UNIT_IDS).size, 541);
  const cohortCounts = {
    'major-p13c1-co1-nonnet': 25, 'major-p13c2-co1-nonnet': 20, 'major-p13c3-co1-nonnet': 24,
    'major-p13e1-menh': 48, 'major-p13e2-4pal': 48, 'major-p13e3-7pal-j2': 48, 'major-p13f-p2br-dn-ext-4': 4,
  };
  const cohorts = MAJOR_COMPLETION_COHORTS.filter(c => c.unitIds.some(id => PHASE13_MAJOR_SET.has(id)));
  assert.deepEqual(Object.fromEntries(cohorts.map(c => [c.cohortId, c.unitIds.length])), cohortCounts);
  assert.deepEqual(cohorts.flatMap(c => c.unitIds).sort(), [...PHASE13_MAJOR_IDS].sort());
  const ledger = JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
  const entries = new Map(ledger.entries.map(e => [e.starId,e]));
  const cards = new Map(RAW_RELEASE.candidates.map(c => [c.candidateId,c]));
  const reports = fs.readdirSync(path.join(root,'docs/knowledge/releases/v3-interpretation-units/ai-reviews'));
  for (const id of PHASE13_MAJOR_IDS) {
    const tok = tokenOf(id), entry = entries.get(tok), pkt = PACKET_RECORDS.get(id), card = cards.get(tok);
    assert.ok(entry && pkt && card);
    if (pkt.editorialDefinition?.revision?.baseDigest) {
      assert.equal(pkt.editorialDefinition.revision.baseDigest, MAJOR_COMPLETION_CONTENT_DIGESTS[id]);
      assert.equal(pkt.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[tok]);
    } else {
      assert.equal(pkt.contentDigest, MAJOR_COMPLETION_CONTENT_DIGESTS[id]);
    }
    assert.equal(entry.contentDigest, pkt.contentDigest);
    assert.equal(entry.sourceRevision, pkt.sourceRevision);
    assert.equal(entry.editorialVersion, pkt.editorialVersion);
    assert.deepEqual(entry.sourceAuthentication, {status:'UNRESOLVED'});
    assert.deepEqual(entry.rights, {status:'UNRESOLVED'});
    if (card.publication === 'released') {
      assert.equal(card.contentDigest, entry.contentDigest);
      assert.equal(entry.aiVerification.at(-1)?.decision, 'approved');
      assert.equal(entry.aiVerification.at(-1)?.reviewedDigest, entry.contentDigest);
    } else {
      assert.deepEqual(card, {candidateId:tok, publication:'withheld'});
    }
  }
});

test('168/168 live Major cell closure: 160 explicit + 8 clean-room derived = 168/168 RELEASED', () => {
  const released = RAW_RELEASE.candidates.filter((c) => c.publication === 'released');
  const withheld = RAW_RELEASE.candidates.filter((c) => c.publication !== 'released');
  assert.equal(RAW_RELEASE.candidates.length, V3_RECORD_IDS.length);
  assert.equal(released.length, V3_COMMITTED_RUNTIME_RELEASED_COUNT);
  assert.equal(withheld.length, V3_RECORD_IDS.length - V3_COMMITTED_RUNTIME_RELEASED_COUNT);

  const derivedTokens = new Set(MAJOR_LEVELC_DERIVED_UNIT_IDS.map(tokenOf));
  const explicitMajorCells = new Set();
  const derivedMajorCells = new Set();
  for (const c of released) {
    const pc = c.publicContent;
    if (!pc || !MAJOR_SET.has(pc.starId) || !pc.palace) continue;
    const cell = `${pc.starId}:${pc.palace}`;
    if (derivedTokens.has(c.candidateId)) derivedMajorCells.add(cell);
    else explicitMajorCells.add(cell);
  }

  assert.equal(explicitMajorCells.size, 161, '161 explicit major cells must be released (including unlocked thien_phu:phu_the)');
  assert.equal(derivedMajorCells.size, 8, '8 clean-room derived major cells must be released');
  for (const cell of derivedMajorCells) {
    if (cell === 'thien_phu:phu_the') continue; // P13E-01 unlocked explicit :2 alongside derived_fallback :1
    assert.equal(explicitMajorCells.has(cell), false, `derived cell ${cell} must not overlap explicit major cell`);
  }

  const union = new Set([...explicitMajorCells, ...derivedMajorCells]);
  assert.equal(union.size, 168);
  for (const starId of MAJOR_STAR_IDS) {
    for (const palaceId of PALACE_IDS) {
      assert.ok(union.has(`${starId}:${palaceId}`), `missing released major cell ${starId}:${palaceId}`);
    }
  }
});

test('Phase B1 (+5 explicit MDC-CT13/1 major cells): real ENGINE_CAST positive, negative, excluded, unresolved, notice & fail-closed controls', () => {
  const liveReleasedTokens = new Set(RAW_RELEASE.candidates.filter((c) => c.publication === 'released').map((c) => c.candidateId));
  const records = MAJOR_CT13_EXPLICIT_UNIT_IDS.filter((id) => liveReleasedTokens.has(tokenOf(id))).map(recordFor);
  const interpLive = createV3Interpreter(records, {
    root,
    executorFactory: () => EXEC_LIVE,
    capability: CAP_LIVE,
  });
  const interpV1 = createV3Interpreter(records, {
    root,
    executorFactory: () => EXEC_V1,
    capability: CAP_V1_ONLY,
  });
  const interpNone = createV3Interpreter(records, {
    root,
    executorFactory: () => EXEC_NONE,
    capability: null,
  });

  // 1. P2:thai_duong:huynh_de:1 (J2:556) — positive Ngọ hour, non-Tý/Ngọ UNRESOLVED, absent negative, fail-closed without CT13
  {
    const sel = { starId: 'thai_duong', palaceId: 'huynh_de' };
    const pos = { year: 1971, month: 1, day: 22, hour: 12, gender: 1, name: '' };
    const out = interpLive.interpret(pos, sel);
    assert.equal(out.availability, 'released');
    assert.equal(out.interpretations.length, 1);
    assert.equal(out.interpretations[0].applicability, 'APPLIES');
    assert.equal(out.interpretations[0].regime, undefined);
    assert.equal(interpV1.interpret(pos, sel).availability, 'not_evaluable');
    assert.equal(interpNone.interpret(pos, sel).availability, 'not_evaluable');

    const nonTyNgo = { year: 1975, month: 1, day: 16, hour: 4, gender: 1, name: '' };
    assert.equal(interpLive.interpret(nonTyNgo, sel).availability, 'not_evaluable');

    const neg = { year: 1975, month: 1, day: 1, hour: 0, gender: 1, name: '' };
    assert.equal(interpLive.interpret(neg, sel).availability, 'no_applicable');
  }

  // 2. P2:thai_duong:tu_tuc:1 (J2:608) — positive Ngọ hour, night Tý EXCLUDED, OD-H5-SCOPE-01 + J2:604 notices
  {
    const sel = { starId: 'thai_duong', palaceId: 'tu_tuc' };
    const pos = { year: 1971, month: 4, day: 22, hour: 12, gender: 1, name: '' };
    const out = interpLive.interpret(pos, sel);
    assert.equal(out.availability, 'released');
    assert.equal(out.interpretations.length, 1);
    assert.equal(out.interpretations[0].regime, undefined);
    const notice = out.interpretations[0].relationNoticeVi ?? '';
    assert.ok(
      notice.includes('Lưu ý chung của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2, câu mở đầu cung Tử Tức)'),
      'thai_duong:tu_tuc must carry verbatim OD-H5-SCOPE-01 J2:601 notice',
    );
    assert.ok(
      notice.includes('Lời cổ nhân của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2)'),
      'thai_duong:tu_tuc must carry verbatim J2:604 notice',
    );
    assert.equal(interpV1.interpret(pos, sel).availability, 'not_evaluable');
    assert.equal(interpNone.interpret(pos, sel).availability, 'not_evaluable');

    const nightTy = { year: 1971, month: 11, day: 16, hour: 0, gender: 1, name: '' };
    assert.equal(interpLive.interpret(nightTy, sel).availability, 'no_applicable');
  }

  // 3. P2:thai_duong:tat_ach:2 (J2:667) — positive Hợi/Tý Hãm, negative, fail-closed without CT13
  {
    const sel = { starId: 'thai_duong', palaceId: 'tat_ach' };
    const pos = { year: 1971, month: 3, day: 28, hour: 0, gender: 1, name: '' };
    const out = interpLive.interpret(pos, sel);
    assert.equal(out.availability, 'released');
    assert.equal(out.interpretations.length, 1);
    assert.equal(out.interpretations[0].regime, undefined);
    assert.equal(interpV1.interpret(pos, sel).availability, 'not_evaluable');
    assert.equal(interpNone.interpret(pos, sel).availability, 'not_evaluable');

    const neg = { year: 1975, month: 1, day: 1, hour: 0, gender: 1, name: '' };
    assert.equal(interpLive.interpret(neg, sel).availability, 'no_applicable');
  }

  // 4. P2:thai_am:phu_the:1 (J2:585) — positive Quý & Canh (unanimous no-Kỵ at Dần), Ất Hóa Kỵ EXCLUDED (L-10), Hao EXCLUDED
  {
    const sel = { starId: 'thai_am', palaceId: 'phu_the' };
    const pos = { year: 1973, month: 4, day: 16, hour: 0, gender: 1, name: '' };
    const out = interpLive.interpret(pos, sel);
    assert.equal(out.availability, 'released');
    assert.equal(out.interpretations.length, 1);
    assert.equal(out.interpretations[0].regime, undefined);
    assert.equal(interpV1.interpret(pos, sel).availability, 'not_evaluable');
    assert.equal(interpNone.interpret(pos, sel).availability, 'not_evaluable');

    const canhUnanimous = { year: 1970, month: 4, day: 13, hour: 0, gender: 1, name: '' };
    assert.equal(interpLive.interpret(canhUnanimous, sel).availability, 'released');

    const atHoaKyExcluded = { year: 1975, month: 4, day: 18, hour: 0, gender: 1, name: '' };
    assert.equal(interpLive.interpret(atHoaKyExcluded, sel).availability, 'no_applicable');

    const haoExcluded = { year: 1982, month: 4, day: 10, hour: 0, gender: 1, name: '' };
    assert.equal(interpLive.interpret(haoExcluded, sel).availability, 'no_applicable');
  }

  // 5. P2:liem_trinh:thien_di:1 (J2:693) — positive clean, asymmetric unlisted-malefic UNRESOLVED
  {
    const sel = { starId: 'liem_trinh', palaceId: 'thien_di' };
    const pos = { year: 1974, month: 9, day: 4, hour: 12, gender: 1, name: '' };
    const out = interpLive.interpret(pos, sel);
    assert.equal(out.availability, 'released');
    assert.equal(out.interpretations.length, 1);
    assert.equal(out.interpretations[0].regime, undefined);
    assert.equal(interpV1.interpret(pos, sel).availability, 'not_evaluable');
    assert.equal(interpNone.interpret(pos, sel).availability, 'not_evaluable');

    const unlistedMalefic = { year: 1970, month: 8, day: 19, hour: 0, gender: 1, name: '' };
    assert.equal(interpLive.interpret(unlistedMalefic, sel).availability, 'not_evaluable');
  }
});

test('Phase B2 (+8 clean-room MDC-LEVELC-MAJOR/1 derived cells): real ENGINE_CAST positive/negative, regime=derived_rule & fail-closed controls', () => {
  assert.deepEqual(
    DERIVED_WITNESSES.map((w) => w.unitId),
    [...MAJOR_LEVELC_DERIVED_UNIT_IDS],
  );

  const records = MAJOR_LEVELC_DERIVED_UNIT_IDS.map(recordFor);
  const interpLive = createV3Interpreter(records, {
    root,
    executorFactory: () => EXEC_LIVE,
    capability: CAP_LIVE,
  });
  const interpV1 = createV3Interpreter(records, {
    root,
    executorFactory: () => EXEC_V1,
    capability: CAP_V1_ONLY,
  });
  const interpNone = createV3Interpreter(records, {
    root,
    executorFactory: () => EXEC_NONE,
    capability: null,
  });

  for (const w of DERIVED_WITNESSES) {
    const sel = { starId: w.starId, palaceId: w.palaceId };

    const posChart = normalizedChartOf({ ...w.pos, name: '' });
    const negChart = normalizedChartOf({ ...w.neg, name: '' });
    assert.ok(posChart.ok && negChart.ok);
    assert.ok(
      posChart.palaces.find((p) => p.functionId === sel.palaceId)?.stars.some((s) => s.starId === sel.starId),
      `${w.unitId} positive cast must place ${sel.starId} in ${sel.palaceId}`,
    );
    assert.ok(
      !negChart.palaces.find((p) => p.functionId === sel.palaceId)?.stars.some((s) => s.starId === sel.starId),
      `${w.unitId} negative cast must omit ${sel.starId} from ${sel.palaceId}`,
    );

    const outPos = interpLive.interpret({ ...w.pos, name: '' }, sel);
    assert.equal(outPos.availability, 'released', `${w.unitId} positive cast must serve`);
    assert.equal(outPos.interpretations.length, 1);
    assert.equal(outPos.interpretations[0].applicability, 'APPLIES');
    assert.equal(outPos.interpretations[0].regime, 'derived_rule', `${w.unitId} must carry regime=derived_rule`);
    assert.ok(
      outPos.interpretations[0].paragraphs.join(' ').includes('suy dẫn có kiểm soát'),
      `${w.unitId} must honestly disclose controlled-derived non-palace-specific status`,
    );
    if (w.unitId !== 'P2:thien_phu:phu_the:1') {
      assert.ok(
        (outPos.interpretations[0].conditionVi ?? '').includes('chưa có diễn giải sách cổ riêng'),
        `${w.unitId} conditionVi must disclose no direct palace-specific classical reading is released`,
      );
    }

    const outNeg = interpLive.interpret({ ...w.neg, name: '' }, sel);
    assert.equal(outNeg.availability, 'no_applicable', `${w.unitId} negative cast must be no_applicable`);

    assert.equal(interpV1.interpret({ ...w.pos, name: '' }, sel).availability, 'not_evaluable');
    assert.equal(interpNone.interpret({ ...w.pos, name: '' }, sel).availability, 'not_evaluable');
  }
});

test('explicit_rule > derived_rule precedence: v3Runtime suppresses derived_rule when an explicit major rule exists for the same cell', () => {
  const explicitRec = recordFor('P2:thai_duong:huynh_de:1');
  const syntheticDerived = structuredClone(recordFor('P2:that_sat:tai_bach:1'));
  syntheticDerived.candidateId = tokenOf('P2:thai_duong:huynh_de:99');
  syntheticDerived.publicContent.starId = 'thai_duong';
  syntheticDerived.publicContent.palace = 'huynh_de';
  syntheticDerived.publicContent.paragraphs = ['SYNTHETIC DERIVED SHOULD BE SUPPRESSED'];

  const pos = { year: 1971, month: 1, day: 22, hour: 12, gender: 1, name: '' };
  const sel = { starId: 'thai_duong', palaceId: 'huynh_de' };

  for (const ordered of [[explicitRec, syntheticDerived], [syntheticDerived, explicitRec]]) {
    const interp = createV3Interpreter(ordered, {
      root,
      executorFactory: () => EXEC_LIVE,
      capability: CAP_LIVE,
    });
    const out = interp.interpret(pos, sel);
    assert.equal(out.availability, 'released');
    assert.equal(out.interpretations.length, 1);
    assert.equal(out.interpretations[0].regime, undefined);
    assert.ok(!JSON.stringify(out).includes('SYNTHETIC DERIVED SHOULD BE SUPPRESSED'));
  }
});

test('live HTTP POST /api/released-interpretations/v3 serves all 13 released Major-168 units (5 explicit + 8 derived_rule)', async (t) => {
  assert.equal(defaultV3Release.releasedCount(), V3_COMMITTED_RUNTIME_RELEASED_COUNT);
  const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { maxRequests: 200 } }).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });
  const endpoint = `http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;

  const postV3 = async (input, selection) => {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input, selection }),
    });
    assert.equal(res.status, 200);
    return res.json();
  };

  const P14B1_RETIRED_TO_LIVE_SUCCESSOR = Object.freeze({
    'P2:thai_duong:huynh_de:1': 'P2:thai_duong:huynh_de:4',
    'P2:thai_duong:tat_ach:2': 'P2:thai_duong:tat_ach:3',
  });
  for (const w of EXPLICIT_WITNESSES) {
    const expectedLiveUnitId = P14B1_RETIRED_TO_LIVE_SUCCESSOR[w.unitId] ?? w.unitId;
    const sel = { starId: w.starId, palaceId: w.palaceId };
    const trace = defaultV3Release.interpretIdentified(w.pos, sel);
    assert.equal(trace.response.availability, 'released', `defaultV3Release must serve ${expectedLiveUnitId}`);
    assert.ok(trace.served.some((row) => row.unitId === expectedLiveUnitId), `expected live served unit ${expectedLiveUnitId}`);
    if (expectedLiveUnitId !== w.unitId) {
      assert.equal(trace.served.some((row) => row.unitId === w.unitId), false, `retired legacy ${w.unitId} must not be served`);
    }

    const body = await postV3(w.pos, sel);
    assert.equal(body.availability, 'released', `HTTP availability released expected for ${w.unitId}`);
    assert.ok(body.interpretations.length >= 1);
    assert.equal(body.interpretations.some((i) => i.regime === 'derived_rule'), false, `${w.unitId} must serve as explicit rule`);
    if (w.unitId === 'P2:thai_duong:tu_tuc:1') {
      const notice = body.interpretations[0].relationNoticeVi ?? '';
      assert.ok(notice.includes('Lưu ý chung của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2, câu mở đầu cung Tử Tức)'));
      assert.ok(notice.includes('Lời cổ nhân của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2)'));
    }

    const negBody = await postV3(w.neg, sel);
    assert.equal(negBody.availability, 'no_applicable', `HTTP negative expected no_applicable for ${w.unitId}`);
  }

  for (const w of DERIVED_WITNESSES) {
    const sel = { starId: w.starId, palaceId: w.palaceId };
    const pos = { ...w.pos, name: '' };
    const neg = { ...w.neg, name: '' };

    const trace = defaultV3Release.interpretIdentified(pos, sel);
    if (w.unitId === 'P2:thien_phu:phu_the:1') {
      // P13E-01 unlocked explicit P2:thien_phu:phu_the:2: verify explicit :2 serves on 1975-01-13 h=12
      // and derived_fallback :1 serves via live HTTP on non-malefic 1975-01-04 h=20.
      assert.equal(trace.response.availability, 'released');
      assert.ok(trace.served.some((row) => row.unitId === 'P2:thien_phu:phu_the:2'));
      const fbInput = { year: 1975, month: 1, day: 4, hour: 20, gender: 1, name: '' };
      const fbTrace = defaultV3Release.interpretIdentified(fbInput, sel);
      assert.equal(fbTrace.response.availability, 'released');
      assert.ok(fbTrace.served.some((row) => row.unitId === 'P2:thien_phu:phu_the:1'));
      const fbBody = await postV3(fbInput, sel);
      assert.equal(fbBody.availability, 'released');
      assert.equal(fbBody.interpretations.length, 1);
      assert.equal(fbBody.interpretations[0].regime, 'derived_fallback');
      const negBody = await postV3(neg, sel);
      assert.equal(negBody.availability, 'no_applicable', `HTTP negative expected no_applicable for ${w.unitId}`);
      continue;
    }
    assert.equal(trace.response.availability, 'released', `defaultV3Release must serve ${w.unitId}`);
    assert.ok(trace.served.some((row) => row.unitId === w.unitId), `expected live served unit ${w.unitId}`);

    const body = await postV3(pos, sel);
    assert.equal(body.availability, 'released', `HTTP availability released expected for ${w.unitId}`);
    assert.equal(body.interpretations.length, 1);
    assert.ok(['derived_rule', 'derived_fallback'].includes(body.interpretations[0].regime), `HTTP ${w.unitId} must carry derived regime`);

    const negBody = await postV3(neg, sel);
    assert.equal(negBody.availability, 'no_applicable', `HTTP negative expected no_applicable for ${w.unitId}`);
  }
});

test('clean-room basis & prose/notice hygiene: zero Han chars, zero raw internal IDs, zero barred terms, zero textRegressionReasons', () => {
  const basisPath = path.join(root, 'docs/knowledge/research/v3-p2-major-levelc-general-basis/major-general-basis-14.txt');
  const rawBasis = fs.readFileSync(basisPath, 'utf8');
  assert.ok(!rawBasis.includes('\r\n'), 'major-general-basis-14.txt must be LF-only');
  const lines = rawBasis.trimEnd().split('\n');
  assert.equal(lines.length, 14, 'major-general-basis-14.txt must have 14 star lines');

  const FORBIDDEN_BASIS_RE = /vấn đáp|ở mệnh|vào mệnh|tại mệnh|cung mệnh|miếu|vượng|đắc|hãm|đồng cung|đồng độ|tân biên|thái thứ lang|nội các|naj|v2_f0|ác diệu|kỷ cương|phong hiến|phóng đãng|thượng tướng|phụ tá|[\u4e00-\u9fff]/i;
  const seenStars = new Set();
  for (const line of lines) {
    assert.ok(!FORBIDDEN_BASIS_RE.test(line), `clean-room violation in basis line: ${line}`);
    const obj = JSON.parse(line);
    seenStars.add(obj.starId);
    assert.ok(obj.nameVi && typeof obj.nameVi === 'string');
    assert.ok(Array.isArray(obj.themes) && obj.themes.length > 0);
  }
  assert.deepEqual([...seenStars].sort(), [...MAJOR_STAR_IDS].sort());

  const RAW_ID_RE = /\b(?:OD-[A-Z0-9-]+|MDC-[A-Z0-9/-]+|GATE-[A-Z0-9-]+|P2:[a-z0-9_:]+|J2:\d+|W1:\d+|D-[1-8][a-z]?|L-10|CO-1)\b/;
  const HAN_RE = /[\u3400-\u9fff\uf900-\ufaff]/;

  for (const unitId of MAJOR_COMPLETION_UNIT_IDS) {
    const rec = PACKET_RECORDS.get(unitId);
    assert.ok(validPublicContent(rec.publicContent), `${unitId} failed validPublicContent`);
    for (const txt of servedTexts(rec.publicContent)) {
      assert.ok(!HAN_RE.test(txt), `${unitId} contains Han characters: ${txt}`);
      assert.ok(!RAW_ID_RE.test(txt), `${unitId} leaks raw internal ID: ${txt}`);
      assert.deepEqual(textRegressionReasons(txt), [], `${unitId} triggered textRegressionReasons`);
    }
  }
});
