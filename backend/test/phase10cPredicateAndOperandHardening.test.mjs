// Phase 10C (P10C-01..P10C-05) Predicate, Operand & Residual Unknown Hardening Verification Suite.
// Verifies live post-Scope-008 runtime (74 active keys, V3_DOMAIN_AUTHORITY_V2_BASE = a4d1dd91) across:
//   - P10C-01: thien_luong|tai_bach (532), thai_duong|tai_bach (777), tham_lang|tai_bach (454) decomposition + real ENGINE_CAST witnesses
//   - P10C-02: quan_loc (+1,044), phuc_duc (+799), phu_the (+557) 3-way replay parity, 0 clean losses & 100% hold preservation
//   - P10C-03: verified brightness (BR-MV-PAIR/P2-BR vs Q-BR-01a/BR-CONTEST), hour (DN-AGREE/1 12-hour matrix), D-3 L-10 5-profile
//              Hoa Ky/Quyen/Khoa/Loc unanimity (Canh/Tan/Nham fail-closed), and school/adopted-subset boundaries
//   - P10C-04: unresolved peers (3,931 -> 2,674; menh 2,386 + 288 non-menh), disclosure without suppression, and 24/24 dual-major symmetry
//   - P10C-05: complete 168-cell post-Scope-008 matrix, deterministic digest, tat_ach/huynh_de/Tet 2027 deep dives, and LF hygiene.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  defaultV3Release,
  loadPublishedDomainAuthority,
  V3_DOMAIN_AUTHORITY_V2_BASE
} from '../src/knowledge/v3Release/v3Runtime.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import {
  BR_CONTEST,
  CONTRACTS,
  D1_PROFILE_PIN,
  D3_PROFILE_ORDER,
  DK
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
  createD1Hook,
  createProfileNotBoundHook,
  dnAgree,
  isExactMvPair
} from '../src/knowledge/semantics/domainContracts/d1Brightness.js';
import {
  createD3Hook,
  profileCells
} from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
  applyScope008P2NegSettle,
  createDisjointBrightnessHook
} from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { TOAN_THU_J2_SOURCE } from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { loadSourceProfiles } from '../src/knowledge/semantics/sourceBrightness/sourceBrightness.js';
import { profileContentSha256 } from '../src/knowledge/semantics/brightnessProfiles.js';
import { TU_HOA_SLOTS, TU_HOA_STEMS, tuHoaCarrier } from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { unitIdOf } from '../src/knowledge/v3Release/v3Content.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const P10C_DIR = path.join(ROOT, 'docs', 'engineering', 'release-preparation', 'phase10c-predicate-operand-hardening');
const P10C_JSON_PATH = path.join(P10C_DIR, 'phase10c-168-cell-post-scope008.v1.json');
const P10C_REPORT_PATH = path.join(P10C_DIR, 'PHASE10C_PREDICATE_OPERAND_HARDENING_REPORT.md');
const LOCAL_PATH_LEAK_RE = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])]));
}

function approvedD1Profiles() {
  const all = loadSourceProfiles();
  const copy = structuredClone(all[D1_PROFILE_PIN.profileId]);
  copy.approval = {
    status: 'approved',
    ref: 'TEST-P10C-03',
    decisionRef: 'Q-BR-01',
    reviewers: ['a08c8096374f153ff', 'a6facc98296324262'],
    version: copy.version,
    contentSha256: profileContentSha256(copy),
    covers: [D1_PROFILE_PIN.foldInferenceId],
    note: 'synthetic test approval'
  };
  return { ...all, [D1_PROFILE_PIN.profileId]: copy };
}

const RAW_P10C_JSON = fs.readFileSync(P10C_JSON_PATH, 'utf8');
const P10C_DOC = JSON.parse(RAW_P10C_JSON);
const RAW_P10C_REPORT = fs.readFileSync(P10C_REPORT_PATH, 'utf8');

test('P10C-05: 168-cell post-Scope-008 JSON artifact digest, LF-only hygiene, zero path leaks, and exact global/palace reconciliation', () => {
  assert.equal(RAW_P10C_JSON.includes('\r'), false, 'phase10c JSON must be LF-only');
  assert.equal(RAW_P10C_REPORT.includes('\r'), false, 'phase10c report must be LF-only');
  assert.equal(LOCAL_PATH_LEAK_RE.test(RAW_P10C_JSON), false, 'phase10c JSON must not leak local paths');
  assert.equal(LOCAL_PATH_LEAK_RE.test(RAW_P10C_REPORT), false, 'phase10c report must not leak local paths');

  assert.equal(P10C_DOC.schema, 'b3.phase10c-168-cell-post-scope008/1');
  assert.equal(P10C_DOC.devCorpusOnly, true);
  assert.equal(P10C_DOC.sealedHoldoutTouched, false);
  // Frozen Phase 10C historical baseline pin (a4d1dd91 / 74 active keys); live active keys are verified in P10C-03
  assert.equal(P10C_DOC.authorityV2Base, 'a4d1dd919f99771bd0484d9f01517e79edc9de9e');
  assert.equal(P10C_DOC.activeAuthorityKeysCount, 74);
  assert.equal(P10C_DOC.releasedCount, 1354);
  assert.equal(P10C_DOC.governanceLocks.scoring, 'NONE');
  assert.equal(P10C_DOC.governanceLocks.netting, false);
  assert.equal(P10C_DOC.governanceLocks.winner, null);
  assert.equal(P10C_DOC.governanceLocks.claimedReleasedDelta, 0);

  // Recompute deterministicDigest over canonical body (excluding sourceSha)
  const { deterministicDigest, ...body } = P10C_DOC;
  assert.equal(
    deterministicDigest,
    sha256Hex(JSON.stringify(canonicalSort({ ...body, sourceSha: undefined })))
  );
  assert.equal(RAW_P10C_REPORT.includes(deterministicDigest), true, 'report must pin exact deterministicDigest');

  // Exact global post-Scope-008 reconciliation (140,000 dev slots)
  const ov = P10C_DOC.postScope008Summary.overall;
  assert.equal(ov.attempted, 140000);
  assert.equal(ov.beforeNotEval, 58682);
  assert.equal(ov.afterNotEval, 33184);
  assert.equal(ov.beforeUndetPeer, 3931);
  assert.equal(ov.afterUndetPeer, 2674);
  assert.equal(ov.beforeClean, 22141);
  assert.equal(ov.afterClean, 23398);
  assert.equal(ov.unknownToClean, 0);
  assert.equal(ov.unknownToExcluded + ov.unknownToDoesNotApply, 25498);
  assert.equal(ov.unknownToNoApplicableTotal, 25498);
  assert.equal(ov.undetPeerToClean, 1257);
  assert.equal(ov.newlyUnknown, 0);
  assert.equal(ov.cleanLosses, 0);
  assert.equal(ov.unknownToUndetPeer, 0);
  assert.equal(
    P10C_DOC.postScope008Summary.postOutcomeVectorSha256,
    '7aeda808737ec2dee038c1b33493c42f77d548470a05edb04bae6d623c456fc7'
  );

  // All 168 star x palace cells present and sum exactly to overall & per-palace totals
  assert.equal(P10C_DOC.cells168.length, 168);
  const seenCells = new Set();
  let sumAttempted = 0;
  let sumAfterNotEval = 0;
  let sumAfterClean = 0;
  let sumAfterPeer = 0;
  let sumNewlyUnknown = 0;
  let sumCleanLosses = 0;
  for (const c of P10C_DOC.cells168) {
    assert.equal(seenCells.has(c.cell), false, `duplicate cell ${c.cell}`);
    seenCells.add(c.cell);
    assert.equal(c.transitions.newlyUnknown, 0, `${c.cell} newlyUnknown must be 0`);
    assert.equal(c.transitions.cleanLosses, 0, `${c.cell} cleanLosses must be 0`);
    assert.equal(c.transitions.unknownToUndetPeer, 0, `${c.cell} unknownToUndetPeer must be 0`);
    assert.equal(
      c.before.notEvaluable - c.after.notEvaluable,
      c.transitions.unknownToNoApplicableTotal + c.transitions.unknownToClean,
      `${c.cell} unknown delta mismatch`
    );
    const remCauses = c.remainingCauses ?? [];
    const remCauseSum = remCauses.reduce((s, r) => s + r.count, 0);
    assert.equal(remCauseSum, c.after.notEvaluable, `${c.cell} remainingCauses must sum exactly to after.notEvaluable`);
    for (const rc of remCauses) {
      assert.equal(rc.key.includes('UNEXPLAINED'), false, `${c.cell} must have 0 UNEXPLAINED causes`);
      assert.equal(rc.key.includes('IMPLEMENTATION_DEFECT'), false, `${c.cell} must have 0 IMPLEMENTATION_DEFECT causes`);
    }
    sumAttempted += c.attempted;
    sumAfterNotEval += c.after.notEvaluable;
    sumAfterClean += c.after.clean;
    sumAfterPeer += c.after.undetPeer;
    sumNewlyUnknown += c.transitions.newlyUnknown;
    sumCleanLosses += c.transitions.cleanLosses;
  }
  assert.equal(sumAttempted, 140000);
  assert.equal(sumAfterNotEval, 33184);
  assert.equal(sumAfterClean, 23398);
  assert.equal(sumAfterPeer, 2674);
  assert.equal(sumNewlyUnknown, 0);
  assert.equal(sumCleanLosses, 0);

  // Priority tat_ach & huynh_de + Tet 2027 deep dives reconcile exactly
  const ta = P10C_DOC.p10c05PriorityDivesAndTet2027.tat_ach;
  const hd = P10C_DOC.p10c05PriorityDivesAndTet2027.huynh_de;
  assert.equal(ta.summary.beforeNotEval, 6277);
  assert.equal(ta.summary.afterNotEval, 3074);
  assert.equal(ta.reconciledResidualTotal, 3074);
  assert.equal(ta.summary.newlyUnknown, 0);
  assert.equal(hd.summary.beforeNotEval, 6231);
  assert.equal(hd.summary.afterNotEval, 2990);
  assert.equal(hd.reconciledResidualTotal, 2990);
  assert.equal(hd.summary.afterUndetPeer, 0);
  assert.equal(hd.summary.newlyUnknown, 0);

  const tet = P10C_DOC.p10c05PriorityDivesAndTet2027.tet2027PostScope008;
  assert.equal(tet.beforeTotals624.notEvaluable, 3782);
  assert.equal(tet.afterTotals624.notEvaluable, 2262);
  assert.equal(tet.afterTotals624.clean, 1400);
  assert.equal(tet.afterTotals624.unresolvedPeers, 158);
  assert.equal(tet.afterTotals624.errors, 0);
  assert.equal(tet.topResidualUnknownCellsByDistinctGroup.length > 0, true);
});

test('P10C-01: exhaustive tai_bach residual decomposition (532/777/454) + live ENGINE_CAST positive, negative (DNA/EXCLUDED), and UNRESOLVED witnesses', () => {
  const dive = P10C_DOC.p10c01TaiBachDeepDive;
  assert.equal(dive.thienLuongTaiBach.afterNotEvaluable, 532);
  assert.equal(dive.thienLuongTaiBach.reconciledResidualTotal, 532);
  assert.equal(dive.thaiDuongTaiBach.afterNotEvaluable, 777);
  assert.equal(dive.thaiDuongTaiBach.reconciledResidualTotal, 777);
  assert.equal(dive.thamLangTaiBach.afterNotEvaluable, 454);
  assert.equal(dive.thamLangTaiBach.reconciledResidualTotal, 454);

  // Verify every single taxonomy sum matches reconciled total
  for (const target of [dive.thienLuongTaiBach, dive.thaiDuongTaiBach, dive.thamLangTaiBach]) {
    const taxSum = target.byTaxonomy.reduce((s, r) => s + r.count, 0);
    const hostSum = target.byHostConfig.reduce((s, r) => s + r.count, 0);
    assert.equal(taxSum, target.afterNotEvaluable, `${target.cell} taxonomy sum`);
    assert.equal(hostSum, target.afterNotEvaluable, `${target.cell} hostConfig sum`);
  }

  // Verify D-04 Thien Khong (22), Q-BR-01a (18), NOT_LISTED (7), EX-1 (133), SCOPE-1 (26) on thien_luong|tai_bach
  const tlTax = Object.fromEntries(dive.thienLuongTaiBach.byTaxonomy.map((x) => [x.key, x.count]));
  assert.equal(tlTax.undefined_formation_d04_thien_khong, 22);
  assert.equal(tlTax.q_br_01a_idle_seat, 18);
  assert.equal(tlTax.not_listed_host_or_fact, 7);
  assert.equal(tlTax.exclusion_hold_ex1, 133);
  assert.equal(tlTax.solo_status_scope1_hold, 26);

  // Replay ALL pinned P10C-01 real ENGINE_CAST witnesses on live defaultV3Release
  const targets = [dive.thienLuongTaiBach, dive.thaiDuongTaiBach, dive.thamLangTaiBach];
  for (const target of targets) {
    const witnesses = Object.entries(target.witnesses);
    assert.ok(witnesses.some(([k]) => k.includes('|POSITIVE|')), `${target.cell} must have POSITIVE witness`);
    assert.ok(witnesses.some(([k]) => k.includes('|NEGATIVE_')), `${target.cell} must have NEGATIVE witness`);
    assert.ok(witnesses.some(([k]) => k.includes('|UNRESOLVED|')), `${target.cell} must have UNRESOLVED witness`);

    const liveExec = createPublishedP2Executor(ROOT, { capability: loadPublishedDomainAuthority(ROOT) });
    for (const [wKey, w] of witnesses) {
      const res = defaultV3Release.interpretIdentified({ name: '', ...w.input }, w.selection);
      // On tham_lang+tu_vi at Mão (2129-08-24 h=2 F), Phase 10E-M1 added P2:tham_lang:tai_bach:3 (紫微同),
      // which evaluates UNRESOLVED on this chart while historical P2:tham_lang:tai_bach:2 stays DOES_NOT_APPLY.
      if (wKey === 'tham_lang|tai_bach|NEGATIVE_DOES_NOT_APPLY') {
        const cast = normalizedChartCastOf({ name: '', ...w.input });
        assert.equal(
          liveExec(cast.chart, 'P2:tham_lang:tai_bach:2', 'COMPUTED', { underDecision: true })?.result,
          'DOES_NOT_APPLY',
          `${wKey} historical P2:tham_lang:tai_bach:2 must remain DOES_NOT_APPLY`
        );
        assert.equal(
          liveExec(cast.chart, 'P2:tham_lang:tai_bach:3', 'COMPUTED', { underDecision: true })?.result,
          'UNRESOLVED',
          `${wKey} newly released P2:tham_lang:tai_bach:3 must hold UNRESOLVED`
        );
        assert.equal(res.response.availability, 'not_evaluable', `${wKey} post-P10E-M1 availability`);
        assert.deepEqual(res.response.interpretations, []);
        continue;
      }
      assert.equal(res.response.availability, w.expectedAvailability, `${wKey} availability`);
      if (w.expectedAvailability === 'released') {
        assert.equal(res.response.undetermined, false, `${wKey} clean release must have undetermined=false`);
        const servedIds = res.served.map((s) => s.unitId).sort();
        assert.deepEqual(servedIds, w.servedUnitIds, `${wKey} servedUnitIds`);
      } else if (w.expectedAvailability === 'no_applicable') {
        assert.equal(res.response.undetermined, false, `${wKey} no_applicable must have undetermined=false`);
        assert.deepEqual(res.response.interpretations, []);
      } else if (w.expectedAvailability === 'not_evaluable') {
        assert.deepEqual(res.response.interpretations, []);
      }
    }
  }
});

test('P10C-02: Quan Loc (+1,044), Phuc Duc (+799), Phu The (+557) 3-way replay matches Phase 8E/9H/Post-S008 with 0 clean losses and 100% hold preservation', () => {
  const replay = P10C_DOC.p10c02ThreeWayReplay;
  const expected = {
    quan_loc: { oldToP9hNotEval: 1044, p9hToPostNotEval: -291, postPeer: 0, postClean: 2435, postNotEval: 2610, clauseSum: 1044 },
    phuc_duc: { oldToP9hNotEval: 799, p9hToPostNotEval: -1670, postPeer: 0, postClean: 2136, postNotEval: 1879, clauseSum: 799 },
    phu_the: { oldToP9hNotEval: 557, p9hToPostNotEval: -1870, postPeer: 0, postClean: 2259, postNotEval: 3305, clauseSum: 740 }
  };

  for (const [palaceId, exp] of Object.entries(expected)) {
    const r = replay[palaceId];
    assert.equal(r.exactOldPre9cMatchesPhase8eRef, true, `${palaceId} Old pre-9C must match Phase 8E byte-for-byte`);
    assert.equal(r.deltas.oldToP9hNotEvaluable, exp.oldToP9hNotEval, `${palaceId} Old->9H unknown delta`);
    assert.equal(r.deltas.p9hToPostNotEvaluable, exp.p9hToPostNotEval, `${palaceId} 9H->Post-S008 unknown delta`);
    assert.equal(r.postScope008.undetPeer, exp.postPeer, `${palaceId} Post-S008 undetPeer`);
    assert.equal(r.postScope008.clean, exp.postClean, `${palaceId} Post-S008 clean`);
    assert.equal(r.postScope008.notEvaluable, exp.postNotEval, `${palaceId} Post-S008 notEvaluable`);

    // 100% clean-match preservation across every transition
    assert.equal(r.cleanLosses.oldToP9h, 0, `${palaceId} Old->9H clean losses`);
    assert.equal(r.cleanLosses.p9hToPost, 0, `${palaceId} 9H->Post clean losses`);
    assert.equal(r.cleanLosses.oldToPost, 0, `${palaceId} Old->Post clean losses`);

    // Exact per-clause inflow sum
    const sumClauses = r.perClauseUnknownInflow.reduce((s, u) => s + u.p9hUnknownInflow, 0);
    assert.equal(sumClauses, exp.clauseSum, `${palaceId} per-clause unknown inflow sum`);

    // 100% legitimate hold preservation: every non-SCOPE1/EX1 hold bucket in holdPreservation stayed preserved_hold
    for (const row of r.holdPreservation) {
      const [bucket, status] = row.key.split('|');
      assert.equal(status.startsWith('unexpected_'), false, `${palaceId} unexpected transition ${row.key}`);
      if (!bucket.includes('scope1') && !bucket.includes('ex1')) {
        assert.equal(status, 'preserved_hold', `${palaceId} legitimate hold ${bucket} must stay preserved_hold`);
      }
    }
  }
});

test('P10C-03: verified brightness (BR-MV-PAIR/P2-BR vs Q-BR-01a/BR-CONTEST), hour (DN-AGREE/1 12-hour matrix), D-3 L-10 5-profile Hoa Ky/Quyen/Khoa unanimity, and school boundaries', () => {
  const profiles = approvedD1Profiles();
  const d1P2 = createD1Hook({ profiles, palace: { dn: true, ct13Dn: true }, mvPair: true });
  const d1Menh = createD1Hook({ profiles, dnCombined: true, mvPair: true });
  const makeEnv = (target, branchId, starId, hourBranch = 7, displayed = { brightness: 'Đ', brightnessLabel: 'Đắc' }) => ({
    normalized: { palaces: [{ functionId: target, branchId, stars: [{ starId, ...displayed }] }] },
    chartRef: { hourBranch },
    inputMissing: false
  });

  // 1. BR-MV-PAIR exact ordered ['M', 'V'] vs rejected alternatives
  assert.equal(isExactMvPair(['M', 'V']), true);
  for (const bad of [['V', 'M'], ['M', 'M'], ['M', 'V', 'Đ'], ['B', 'H'], ['M'], []]) {
    assert.equal(isExactMvPair(bad), false, `isExactMvPair(${JSON.stringify(bad)})`);
  }
  const mvInvalid = d1P2({ op: 'brightness', star: 'tham_lang', target: 'tai_bach', grades: ['V', 'M'] }, 'condition', '$', makeEnv('tai_bach', 7, 'tham_lang'));
  assert.equal(mvInvalid.status, 'UNRESOLVED');
  assert.deepEqual(mvInvalid.detail.reasons, ['UNSUPPORTED_LEAF_ENCODING']);

  // 2. Adjacent seats on tham_lang: Thin(5) 閑 -> OVERLAY_PENDING_QBR01A (even under ['M','V']), Ty(6) 陷 -> NO_MATCH,
  //    Ngo(7) 旺 -> MATCH, Tuat(11) BR-CONTEST {廟,旺} -> single-letter ['M'] CONTESTED (CROSS_LINE_GRADE_CONTEST) while BR-MV-PAIR ['M','V'] agrees MATCH!
  const tlThin = d1P2({ op: 'brightness', star: 'tham_lang', target: 'tai_bach', grades: ['M', 'V'] }, 'condition', '$', makeEnv('tai_bach', 5, 'tham_lang'));
  const tlTy = d1P2({ op: 'brightness', star: 'tham_lang', target: 'tai_bach', grades: ['M', 'V'] }, 'condition', '$', makeEnv('tai_bach', 6, 'tham_lang'));
  const tlNgo = d1P2({ op: 'brightness', star: 'tham_lang', target: 'tai_bach', grades: ['M', 'V'] }, 'condition', '$', makeEnv('tai_bach', 7, 'tham_lang'));
  const tlTuatSingleM = d1P2({ op: 'brightness', star: 'tham_lang', target: 'tai_bach', grades: ['M'] }, 'condition', '$', makeEnv('tai_bach', 11, 'tham_lang'));
  const tlTuatMvPair = d1P2({ op: 'brightness', star: 'tham_lang', target: 'tai_bach', grades: ['M', 'V'] }, 'condition', '$', makeEnv('tai_bach', 11, 'tham_lang'));
  assert.equal(tlThin.status, 'UNRESOLVED');
  assert.deepEqual(tlThin.detail.reasons, ['OVERLAY_PENDING_QBR01A']);
  assert.equal(tlTy.status, 'NO_MATCH');
  assert.equal(tlNgo.status, 'MATCH');
  assert.equal(tlTuatSingleM.status, 'UNRESOLVED');
  assert.equal(tlTuatSingleM.detail.state, 'CONTESTED');
  assert.deepEqual(tlTuatSingleM.detail.reasons, ['CROSS_LINE_GRADE_CONTEST']);
  assert.equal(tlTuatMvPair.status, 'MATCH');
  assert.equal(tlTuatMvPair.detail.contest.agreed, true);

  // Scope separation: P2-BR refuses menh; D1 refuses non-menh
  const p2OnMenh = d1P2({ op: 'brightness', star: 'tham_lang', target: 'menh', grades: ['M', 'V'] }, 'condition', '$', makeEnv('menh', 7, 'tham_lang'));
  assert.equal(p2OnMenh.status, 'UNRESOLVED');
  assert.deepEqual(p2OnMenh.detail.reasons, ['MENH_NOT_IN_P2_SCOPE']);
  const d1OnPalace = d1Menh({ op: 'brightness', star: 'tham_lang', target: 'tai_bach', grades: ['M', 'V'] }, 'condition', '$', makeEnv('tai_bach', 7, 'tham_lang'));
  assert.equal(d1OnPalace.status, 'UNRESOLVED');
  assert.deepEqual(d1OnPalace.detail.reasons, ['PALACE_BRIGHTNESS_NOT_DECIDED']);

  // Disjoint supporting brightness boundary: SUPBR_CONTRACT_STARS routed, 4 unapproved supporting stars fail closed
  const disjoint = createDisjointBrightnessHook({ d1Hook: d1P2, supBrHook: () => ({ status: 'MATCH' }) });
  for (const okSup of ['van_khuc', 'kinh_duong', 'da_la']) {
    assert.deepEqual(disjoint({ op: 'brightness', star: okSup, target: 'quan_loc', grades: ['H'] }, 'exclusion', '$', makeEnv('quan_loc', 5, okSup)), { status: 'MATCH' });
  }
  for (const blockedSup of ['van_xuong', 'hoa_tinh', 'linh_tinh', 'huu_bat']) {
    assert.equal(disjoint({ op: 'brightness', star: blockedSup, target: 'quan_loc', grades: ['H'] }, 'exclusion', '$', makeEnv('quan_loc', 5, blockedSup)), undefined);
  }
  assert.equal(CONTRACTS.some((c) => c.id === 'MDC-SUPBR-EXT/2'), false);

  // 3. DN-AGREE/1 exact 12-hour boundary matrix (子=1 NIGHT, 午=7 DAY, all 10 intermediate hours DN_BOUNDARY_OPEN, missing -> HOUR_UNKNOWN)
  assert.deepEqual(dnAgree({ hourBranch: 1 }), { birth: 'NIGHT', reason: null });
  assert.deepEqual(dnAgree({ hourBranch: 7 }), { birth: 'DAY', reason: null });
  assert.deepEqual(dnAgree({ hourBranch: 1, inputMissing: true }), { birth: null, reason: 'HOUR_UNKNOWN' });
  for (const hb of [2, 3, 4, 5, 6, 8, 9, 10, 11, 12]) {
    assert.deepEqual(dnAgree({ hourBranch: hb }), { birth: null, reason: 'DN_BOUNDARY_OPEN' }, `hourBranch ${hb}`);
    const tdRes = d1P2({ op: 'brightness', star: 'thai_duong', target: 'tai_bach', grades: ['H'] }, 'condition', '$', makeEnv('tai_bach', 12, 'thai_duong', hb));
    assert.equal(tdRes.status, 'UNRESOLVED', `thai_duong@tai_bach hourBranch ${hb}`);
    assert.deepEqual(tdRes.detail.reasons, ['DN_BOUNDARY_OPEN']);
  }
  // Adjacent hours on real thai_duong@Hoi(12) (seat 陷): hour 1 (子 NIGHT) -> MATCH on ['H'], hour 7 (午 DAY) -> DN_GRADE_DISAGREE
  const tdTy = d1P2({ op: 'brightness', star: 'thai_duong', target: 'tai_bach', grades: ['H'] }, 'condition', '$', makeEnv('tai_bach', 12, 'thai_duong', 1));
  const tdNgo = d1P2({ op: 'brightness', star: 'thai_duong', target: 'tai_bach', grades: ['H'] }, 'condition', '$', makeEnv('tai_bach', 12, 'thai_duong', 7));
  assert.equal(tdTy.status, 'MATCH');
  assert.equal(tdNgo.status, 'UNRESOLVED');
  assert.deepEqual(tdNgo.detail.reasons, ['DN_GRADE_DISAGREE']);

  // 4. D-3 L-10 5-profile Tu Hoa unanimity (Canh/Tan/Nham fail-closed; non-NATAL layer fail-closed)
  assert.equal(D3_PROFILE_ORDER.length, 5);
  const disputedBySlot = {};
  for (const slot of TU_HOA_SLOTS) {
    disputedBySlot[slot] = [];
    for (let s = 0; s < 10; s += 1) {
      const carriers = new Set(D3_PROFILE_ORDER.map((p) => tuHoaCarrier(p, s, slot)));
      if (carriers.size > 1) disputedBySlot[slot].push(TU_HOA_STEMS[s]);
    }
  }
  assert.deepEqual(disputedBySlot.hoa_loc, []);
  assert.deepEqual(disputedBySlot.hoa_quyen, ['Tân']);
  assert.deepEqual(disputedBySlot.hoa_khoa, ['Canh', 'Nhâm']);
  assert.deepEqual(disputedBySlot.hoa_ky, ['Canh']);

  // Profile cells report marks Canh(6)/Tan(7)/Nham(8) disputed on their respective slots and Giap(0)..Ky(5)/Quy(9) unanimous
  assert.equal(profileCells(6, ['hoa_ky'])[0].disputed, true);
  assert.equal(profileCells(7, ['hoa_quyen'])[0].disputed, true);
  assert.equal(profileCells(8, ['hoa_khoa'])[0].disputed, true);
  for (const unanimousStem of [0, 1, 2, 3, 4, 5, 9]) {
    for (const slot of TU_HOA_SLOTS) {
      assert.equal(profileCells(unanimousStem, [slot])[0].disputed, false, `stem ${unanimousStem} ${slot}`);
    }
  }

  // Non-NATAL layer fails closed with TU_HOA_DECADAL_OUT_OF_SCOPE
  const decadalHook = createD3Hook(D3_PROFILE_ORDER[0], { layer: 'DECADAL' });
  const decOut = decadalHook({ op: 'tu_hoa', hoa: 'hoa_ky', star: 'thien_dong', target: 'menh' }, 'exclusion', '$', { natal: { canIndex: 0 } });
  assert.equal(decOut.status, 'UNRESOLVED');
  assert.deepEqual(decOut.detail.reasons, ['TU_HOA_DECADAL_OUT_OF_SCOPE']);

  // 5. School boundaries: non-J2 clause -> PROFILE_NOT_BOUND; BR-ATTRIBUTION/1 display never alters J2 evaluation; non-default school rejected
  const nonJ2 = createProfileNotBoundHook();
  const nonJ2Res = nonJ2({ op: 'brightness', star: 'thien_luong', target: 'tai_bach', grades: ['M'] });
  assert.equal(nonJ2Res.status, 'UNRESOLVED');
  assert.deepEqual(nonJ2Res.detail.reasons, ['PROFILE_NOT_BOUND']);

  // Changing T1 display grade on thien_luong@Mui(8) (J2=入廟) between Đắc and Hãm never alters J2 evaluation
  const evalDispDac = d1P2({ op: 'brightness', star: 'thien_luong', target: 'tai_bach', grades: ['M'] }, 'condition', '$', makeEnv('tai_bach', 8, 'thien_luong', 7, { brightness: 'Đ', brightnessLabel: 'Đắc' }));
  const evalDispHam = d1P2({ op: 'brightness', star: 'thien_luong', target: 'tai_bach', grades: ['M'] }, 'condition', '$', makeEnv('tai_bach', 8, 'thien_luong', 7, { brightness: 'H', brightnessLabel: 'Hãm' }));
  assert.equal(evalDispDac.status, 'MATCH');
  assert.equal(evalDispHam.status, 'MATCH');
  assert.equal(evalDispDac.detail.attribution.evaluatedGrade.grade, '廟');
  assert.equal(evalDispDac.detail.attribution.displayedGrade.grade, 'Đ');
  assert.equal(evalDispHam.detail.attribution.displayedGrade.grade, 'H');

  // Non-default school refused by applyScope008P2NegSettle
  const j2Sample = {
    unitId: 'P2:tu_vi:tai_bach:2',
    anchors: { stars: [{ starId: 'tu_vi', role: 'host' }], palace: { functionPalaceId: 'tai_bach' } },
    binding: { sources: [{ sourceId: TOAN_THU_J2_SOURCE.sourceId, editionId: TOAN_THU_J2_SOURCE.editionId, locator: { file: TOAN_THU_J2_SOURCE.path, startLine: 635, endLine: 635 } }] }
  };
  const coreNeg = {
    result: 'DOES_NOT_APPLY',
    errors: [],
    unresolved: [],
    conventions: ['SCOPE-1'],
    alternativeChecks: [{ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', side: 'condition', decisive: true }],
    uncomputableAlternatives: []
  };
  const otherSchoolCtx = {
    active: new Set([DK.P2_SCOPE1_LISTED_PAIR_NEG]),
    chartRef: { schoolId: 'trung-chau-experimental' },
    m3: { units: new Set() },
    calendarCertainty: 'COMPUTED',
    inventory: { complete: true }
  };
  assert.deepEqual(applyScope008P2NegSettle(j2Sample, coreNeg, otherSchoolCtx, null).cleared, []);

  // Live adopted subset only: must fail closed if authority unavailable; 86 active keys (post-Scope-009), 0 deferred/rejected keys active
  const liveIds = defaultV3Release.activeDecisionIds();
  assert.ok(Array.isArray(liveIds), 'live defaultV3Release.activeDecisionIds() must be loaded');
  assert.equal(liveIds.length, 86);
  for (const forbidden of ['B3-ADJ-v1-016', 'Q-BR-01a', 'DN_BOUNDARY_OPEN', 'MDC-SUPBR-EXT/2']) {
    assert.equal(liveIds.some((k) => k.includes(forbidden)), false, `forbidden key ${forbidden} must stay inactive`);
  }
  assert.equal(BR_CONTEST.length, P10C_DOC.p10c03VerifiedBoundaries.brContestCellsCount);
});

test('P10C-04: unresolved peers (3,931 -> 2,674; menh 2,386 + 288 non-menh) disclose alternatives without suppression and preserve 24/24 dual-major symmetry', () => {
  const p4 = P10C_DOC.p10c04UnresolvedPeersAndSymmetry;
  assert.equal(p4.beforeTotal, 3931);
  assert.equal(p4.afterTotal, 2674);
  assert.equal(p4.resolvedTotal, 1257);
  assert.equal(p4.menhRemaining, 2386);
  assert.equal(p4.nonMenhRemaining, 288);
  assert.equal(p4.menhRemaining + p4.nonMenhRemaining, 2674);

  const menhSum = p4.menhAllPeerPairs.reduce((s, r) => s + r.count, 0);
  const nonMenhSum = p4.nonMenhAllPeerPairs.reduce((s, r) => s + r.count, 0);
  assert.equal(menhSum, 2386);
  assert.equal(nonMenhSum, 288);
  assert.equal(p4.nonMenhAllPeerPairs.length, 9);

  // Verify 7 non-Menh palaces have 0 remaining unresolved peers
  const remPalaceMap = Object.fromEntries(p4.byPalaceRemaining.map((x) => [x.key, x.count]));
  for (const zeroPal of ['phu_mau', 'phuc_duc', 'quan_loc', 'thien_di', 'tu_tuc', 'phu_the', 'huynh_de']) {
    assert.equal(remPalaceMap[zeroPal] ?? 0, 0, `${zeroPal} must have 0 remaining unresolved peers`);
  }

  // Live replay of representative unresolved-peer witnesses across menh + all 4 non-menh palaces with remaining peers
  const samplePalaces = new Set(['menh', 'tat_ach', 'no_boc', 'dien_trach', 'tai_bach']);
  const verifiedPalaces = new Set();
  for (const [k, w] of Object.entries(p4.peerWitnesses)) {
    if (!samplePalaces.has(w.selection.palaceId) || verifiedPalaces.has(w.selection.palaceId)) continue;
    const res = defaultV3Release.interpretIdentified({ name: '', ...w.input }, w.selection);
    assert.equal(res.response.availability, 'released', `${k} must preserve applicable reading`);
    assert.equal(res.response.undetermined, true, `${k} must disclose undetermined=true`);
    assert.equal(res.response.interpretations.length >= 1, true, `${k} must return served prose`);
    assert.deepEqual(res.served.map((s) => s.unitId).sort(), w.servedUnitIds, `${k} served units`);
    verifiedPalaces.add(w.selection.palaceId);
  }
  assert.deepEqual([...verifiedPalaces].sort(), [...samplePalaces].sort());

  // 24/24 global dual-major symmetry verified live against canonical v3-release.v1.json
  assert.equal(p4.dualMajorSymmetry24.totalPairs, 24);
  assert.equal(p4.dualMajorSymmetry24.symmetricPairs, 24);
  assert.deepEqual(p4.dualMajorSymmetry24.asymmetricPairs, []);

  const releaseDoc = JSON.parse(fs.readFileSync(path.join(ROOT, 'backend', 'src', 'knowledge', 'v3Release', 'v3-release.v1.json'), 'utf8'));
  const released = releaseDoc.candidates.filter((c) => c.publication === 'released');
  for (const pair of p4.dualMajorSymmetry24.pairs) {
    const hasA = released.some((c) => c.publicContent?.starId === pair.starA && (c.publicContent?.cohostStarIds ?? []).includes(pair.starB));
    const hasB = released.some((c) => c.publicContent?.starId === pair.starB && (c.publicContent?.cohostStarIds ?? []).includes(pair.starA));
    assert.equal(hasA && hasB, true, `24/24 symmetry failed for ${pair.pair}`);
    assert.equal(typeof pair.sampleA, 'string');
    assert.equal(typeof pair.sampleB, 'string');
    assert.equal(released.some((c) => unitIdOf(c.candidateId) === pair.sampleA), true);
    assert.equal(released.some((c) => unitIdOf(c.candidateId) === pair.sampleB), true);
  }

  // Confirm all 12 palaces exist in postScope008Summary.byPalace
  assert.deepEqual(Object.keys(P10C_DOC.postScope008Summary.byPalace).sort(), [...PALACE_FUNCTION_ORDER].sort());

  // Confirm conflicting Rule-E peer is never suppressed on a real menh witness (that_sat:19 vs that_sat:02)
  const ruleEKey = Object.keys(p4.peerWitnesses).find((k) => k.startsWith('menh|that_sat|RULE_E_CONTESTED'));
  assert.ok(ruleEKey, 'must have menh|that_sat|RULE_E_CONTESTED witness');
  const ruleEW = p4.peerWitnesses[ruleEKey];
  const exec = createPublishedP2Executor(ROOT);
  const cast = normalizedChartCastOf({ name: '', ...ruleEW.input });
  assert.equal(cast.chart.ok, true);
  const liveRuleE = defaultV3Release.interpretIdentified({ name: '', ...ruleEW.input }, ruleEW.selection);
  assert.equal(liveRuleE.response.availability, 'released');
  assert.equal(liveRuleE.response.undetermined, true);
  assert.equal(
    liveRuleE.undetermined.some((u) => u.unitId === 'M3:menh:that_sat:02'),
    true,
    'liveRuleE.undetermined must disclose conflicting Rule-E peer M3:menh:that_sat:02'
  );
  assert.equal(exec(cast.chart, 'M3:menh:that_sat:02', 'COMPUTED', { underDecision: false }).result, 'UNRESOLVED');
});
