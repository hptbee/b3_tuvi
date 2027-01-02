// Phase 8B Star × Palace Depth & Coverage (`major-p8b-depth-14`, P8B-01..P8B-07) verification suite:
//   - Quan Lộc (+6): P2:tu_vi:quan_loc:3, P2:thien_tuong:quan_loc:6, P2:thien_tuong:quan_loc:7,
//                    P2:cu_mon:quan_loc:2 (Dậu only), P2:cu_mon:quan_loc:3, P2:pha_quan:quan_loc:5
//   - Phu Thê  (+4): P2:thai_am:phu_the:2, P2:thien_luong:phu_the:2, P2:thien_co:phu_the:2, P2:liem_trinh:phu_the:2
//   - Tài Bạch (+1): P2:vu_khuc:tai_bach:4
//   - Tử Tức   (+1): P2:thien_phu:tu_tuc:2 (verbatim J2:601 + J2:604 notices)
//   - Điền Trạch(+1): P2:tham_lang:dien_trach:2
//   - Phúc Đức (+1): P2:thai_duong:phuc_duc:3
// Verifies release/ledger state, digest-bound carbon-high-editorial receipts, real ENGINE_CAST
// positive/negative/excluded/unresolved/fail-closed controls, live HTTP POST /api/released-interpretations/v3
// serving, P2:cu_mon:quan_loc:2 Dậu vs Mão branch partition, P2-HAO & L-10 disclosures, J2:601/604 notices,
// P8B-06 prose hygiene stratum counts, and P8B-07 8/8 WITHHELD reconciliation.
import { HISTORICAL, LIVE, NEW_UNIT_IDS, assertWithheldOnlySuccessor } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createApp } from '../src/app.js';
import { readV3Text } from '../scripts/buildV3Release.mjs';
import {
  defaultV3Release,
  loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import {
  tokenOf,
  unitIdOf,
  validPublicContent,
  servedTexts,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
} from '../src/knowledge/v3Release/v3Content.js';
import { SECTION_SCOPE_NOTICES } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { MAJOR_COMPLETION_COHORTS } from '../src/knowledge/v3Release/majorCompletionCohorts.js';
import { textRegressionReasons } from '../src/knowledge/stars/aiReleasePolicy.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { evaluateV3ProseHygiene } from '../../scripts/release/check-v3-prose-hygiene.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readV3Text(root, p);

const RELEASE_DOC = JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
const LEDGER_DOC = JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
const CANDIDATES_BY_ID = new Map(RELEASE_DOC.candidates.map((c) => [c.candidateId, c]));
const LEDGER_BY_ID = new Map(LEDGER_DOC.entries.map((e) => [e.starId, e]));

const P8B_COHORT = MAJOR_COMPLETION_COHORTS.find((c) => c.cohortId === 'major-p8b-depth-14');
assert.ok(P8B_COHORT, 'major-p8b-depth-14 cohort must exist in majorCompletionCohorts.js');

const P8B_CASES = Object.freeze([
  {
    unitId: 'P2:tu_vi:quan_loc:3',
    starId: 'tu_vi',
    palaceId: 'quan_loc',
    cohost: 'thien_tuong',
    polarity: 'favourable',
    pos: { year: 1970, month: 5, day: 2, hour: 20, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 3, day: 26, hour: 18, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 1, day: 14, hour: 2, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thien_tuong:quan_loc:6',
    starId: 'thien_tuong',
    palaceId: 'quan_loc',
    cohost: 'tu_vi',
    polarity: 'favourable',
    pos: { year: 1970, month: 5, day: 2, hour: 20, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 3, day: 26, hour: 18, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 1, day: 14, hour: 2, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thien_tuong:quan_loc:7',
    starId: 'thien_tuong',
    palaceId: 'quan_loc',
    cohost: 'liem_trinh',
    polarity: 'favourable',
    pos: { year: 1970, month: 2, day: 10, hour: 0, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 9, day: 14, hour: 2, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 1, day: 18, hour: 22, gender: 1, name: '' },
  },
  {
    unitId: 'P2:cu_mon:quan_loc:2',
    starId: 'cu_mon',
    palaceId: 'quan_loc',
    cohost: 'thien_co',
    polarity: 'mixed',
    pos: { year: 1970, month: 1, day: 6, hour: 14, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 4, day: 2, hour: 20, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 1, day: 26, hour: 16, gender: 1, name: '' },
    maoNeg: { year: 1970, month: 3, day: 10, hour: 8, gender: 1, name: '' },
  },
  {
    unitId: 'P2:cu_mon:quan_loc:3',
    starId: 'cu_mon',
    palaceId: 'quan_loc',
    cohost: 'thai_duong',
    polarity: 'mixed',
    pos: { year: 1972, month: 3, day: 10, hour: 8, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 7, day: 10, hour: 18, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 1, day: 6, hour: 4, gender: 1, name: '' },
  },
  {
    unitId: 'P2:pha_quan:quan_loc:5',
    starId: 'pha_quan',
    palaceId: 'quan_loc',
    cohost: 'liem_trinh',
    polarity: 'mixed',
    pos: { year: 1972, month: 3, day: 14, hour: 18, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 3, day: 2, hour: 18, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 1, day: 10, hour: 4, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thai_am:phu_the:2',
    starId: 'thai_am',
    palaceId: 'phu_the',
    cohost: 'thai_duong',
    polarity: 'favourable',
    pos: { year: 1971, month: 2, day: 2, hour: 10, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 2, day: 2, hour: 8, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 5, day: 2, hour: 2, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thien_luong:phu_the:2',
    starId: 'thien_luong',
    palaceId: 'phu_the',
    cohost: 'thien_dong',
    polarity: 'favourable',
    pos: { year: 1970, month: 5, day: 2, hour: 0, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 1, day: 22, hour: 6, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 1, day: 2, hour: 4, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thien_co:phu_the:2',
    starId: 'thien_co',
    palaceId: 'phu_the',
    cohost: 'thai_am',
    polarity: 'favourable',
    pos: { year: 1970, month: 3, day: 18, hour: 22, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 7, day: 10, hour: 6, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 2, day: 22, hour: 20, gender: 1, name: '' },
  },
  {
    unitId: 'P2:liem_trinh:phu_the:2',
    starId: 'liem_trinh',
    palaceId: 'phu_the',
    cohost: 'tham_lang',
    polarity: 'unfavourable',
    pos: { year: 1970, month: 9, day: 2, hour: 4, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 5, day: 6, hour: 20, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 7, day: 10, hour: 12, gender: 1, name: '' },
  },
  {
    unitId: 'P2:vu_khuc:tai_bach:4',
    starId: 'vu_khuc',
    palaceId: 'tai_bach',
    cohost: 'pha_quan',
    polarity: 'mixed',
    pos: { year: 1970, month: 4, day: 22, hour: 14, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 7, day: 18, hour: 20, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 2, day: 22, hour: 10, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thien_phu:tu_tuc:2',
    starId: 'thien_phu',
    palaceId: 'tu_tuc',
    cohost: 'liem_trinh',
    polarity: 'neutral',
    pos: { year: 1970, month: 5, day: 6, hour: 8, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 1, day: 14, hour: 12, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 7, day: 18, hour: 12, gender: 1, name: '' },
  },
  {
    unitId: 'P2:tham_lang:dien_trach:2',
    starId: 'tham_lang',
    palaceId: 'dien_trach',
    cohost: 'vu_khuc',
    polarity: 'mixed',
    pos: { year: 1971, month: 3, day: 10, hour: 10, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 1, day: 6, hour: 4, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 7, day: 10, hour: 18, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thai_duong:phuc_duc:3',
    starId: 'thai_duong',
    palaceId: 'phuc_duc',
    cohost: 'thien_luong',
    polarity: 'favourable',
    pos: { year: 1972, month: 5, day: 6, hour: 18, gender: 1, name: '' },
    negAbsent: { year: 1970, month: 1, day: 2, hour: 0, gender: 1, name: '' },
    hostMaleficExcl: { year: 1970, month: 1, day: 14, hour: 12, gender: 1, name: '' },
    oppOrAuxUnres: { year: 1970, month: 7, day: 18, hour: 12, gender: 1, name: '' },
  },
]);

// Original P8B eight holds followed by the 15 exact later historical holds.
const HISTORICAL_WITHHELD_IDS = Object.freeze([
  'P2M3:pha_quan:menh:04a',
  'P2M3:pha_quan:menh:05',
  'P2M3:pha_quan:menh:07',
  'P2M3:pha_quan:menh:12',
  'P2M3:pha_quan:menh:14',
  'P2:cu_mon:tu_tuc:1',
  'P2:loc_ton:dien_trach:1',
  'P3:formation:tai_loc_giap_ma:1',
  'P2:thien_phu:phu_the:2',
  'P2:cu_mon:tat_ach:2',
  'P2:loc_ton:tu_tuc:2',
  'P2:linh_tinh:phuc_duc:3',
  'P2:liem_trinh:tai_bach:4',
  'P2:liem_trinh:tai_bach:6',
  'P2:thien_co:quan_loc:5',
  'P2:cu_mon:quan_loc:5',
  'P2:thai_duong:phu_the:3',
  'P2:thien_phu:phuc_duc:3',
  'P2:thai_duong:phuc_duc:6',
  'P2:cu_mon:phuc_duc:4',
  'P2:thien_co:phuc_duc:4',
  'P2:van_khuc:tai_bach:3',
  'P2:van_khuc:tai_bach:4',
]);

test('1: all 14 major-p8b-depth-14 units are RELEASED in v3-release.v1.json & ai-release-ledger.json with digest-bound carbon-high-editorial receipts and clean prose hygiene', () => {
  assert.equal(P8B_COHORT.unitIds.length, 14);
  assert.deepEqual(P8B_CASES.map((c) => c.unitId), [...P8B_COHORT.unitIds]);
  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication === 'released').length, 1593);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication !== 'released').length, LIVE.withheld);
  assert.equal(LEDGER_DOC.entries.length, LIVE.registered);

  const reviewsDir = path.join(root, 'docs/knowledge/releases/v3-interpretation-units/ai-reviews');
  const HAN_RE = /\p{Script=Han}/u;
  const RAW_ID_RE = /\b(?:OD-[A-Z0-9-]+|MDC-[A-Z0-9/-]+|GATE-[A-Z0-9-]+|P2:[a-z0-9_:]+|J2:\d+|W1:\d+|DN_[A-Z_]+|BR-ATTRIBUTION)\b/;
  const LEAK_PATH_RE = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

  for (const sc of P8B_CASES) {
    const tok = tokenOf(sc.unitId);
    const cand = CANDIDATES_BY_ID.get(tok);
    assert.ok(cand, `missing release candidate ${sc.unitId}`);
    assert.equal(cand.publication, 'released', `${sc.unitId} must be RELEASED`);
    assert.equal(cand.contentDigest, P8B_COHORT.contentDigests[sc.unitId], `${sc.unitId} digest mismatch vs cohort pin`);
    assert.equal(cand.publicContent.starId, sc.starId);
    assert.equal(cand.publicContent.palace, sc.palaceId);
    assert.deepEqual(cand.publicContent.cohostStarIds, [sc.cohost]);
    assert.equal(cand.publicContent.polarity, sc.polarity);
    assert.equal(validPublicContent(cand.publicContent, sc.unitId), true, `${sc.unitId} failed validPublicContent`);

    for (const txt of servedTexts(cand.publicContent)) {
      assert.equal(HAN_RE.test(txt), false, `${sc.unitId} contains Han: ${txt}`);
      assert.equal(RAW_ID_RE.test(txt), false, `${sc.unitId} leaks internal ID: ${txt}`);
      assert.equal(PRIVATE_PUBLIC_TEXT.test(txt), false, `${sc.unitId} matched PRIVATE_PUBLIC_TEXT`);
      assert.equal(PUBLIC_MARKUP_CONTROL.test(txt), false, `${sc.unitId} matched PUBLIC_MARKUP_CONTROL`);
      assert.deepEqual(personalPredictionHits(txt), [], `${sc.unitId} Rule G hit`);
      assert.deepEqual(textRegressionReasons(txt), [], `${sc.unitId} textRegressionReasons`);
    }

    const ledgerEntry = LEDGER_BY_ID.get(tok);
    assert.ok(ledgerEntry, `missing ledger entry for ${sc.unitId}`);
    assert.equal(ledgerEntry.contentDigest, cand.contentDigest);
    assert.equal(ledgerEntry.sourceAuthentication?.status, 'UNRESOLVED');
    assert.equal(ledgerEntry.rights?.status, 'UNRESOLVED');
    const approval = ledgerEntry.aiVerification.find(
      (d) => d.decision === 'approved' && d.reviewedDigest === cand.contentDigest,
    );
    assert.ok(approval, `missing digest-bound approval for ${sc.unitId}`);
    assert.equal(approval.profileId, 'carbon-high-editorial');
    assert.equal(approval.model, 'gemini-4-carbon-high');

    const reportPath = path.join(reviewsDir, `${tok}-${cand.contentDigest.slice(0, 12)}.json`);
    assert.ok(fs.existsSync(reportPath), `missing review report file for ${sc.unitId}`);
    const rawReport = fs.readFileSync(reportPath, 'utf8');
    assert.equal(rawReport.includes('\r'), false, `${sc.unitId} review report must be LF-only`);
    assert.equal(LEAK_PATH_RE.test(rawReport), false, `${sc.unitId} review report leaked local host path`);
    const report = JSON.parse(rawReport);
    assert.equal(report.decision, 'approved');
    assert.equal(report.profileId, 'carbon-high-editorial');
    assert.equal(report.model, 'gemini-4-carbon-high');
    assert.equal(report.reviewedDigest, cand.contentDigest);
    assert.equal(report.unresolved?.sourceAuthentication, 'UNRESOLVED');
    assert.equal(report.unresolved?.rights, 'UNRESOLVED');
  }
});

test('2: real ENGINE_CAST witnesses verify positive applies, host 6-malefic exclusion, opposite/7-aux UNRESOLVED, Dậu vs Mão branch partition, and fail-closed authority/calendar controls', () => {
  const cap = loadPublishedDomainAuthority(root);
  const execLive = createPublishedP2Executor(root, { capability: cap });
  const execNone = createPublishedP2Executor(root, { capability: null });

  for (const sc of P8B_CASES) {
    const posCast = normalizedChartCastOf(sc.pos);
    const negCast = normalizedChartCastOf(sc.negAbsent);
    const exclCast = normalizedChartCastOf(sc.hostMaleficExcl);
    const unresCast = normalizedChartCastOf(sc.oppOrAuxUnres);
    assert.ok(posCast.chart.ok && negCast.chart.ok && exclCast.chart.ok && unresCast.chart.ok);

    // Positive: executor returns APPLIES / APPLIES_UNDER_CONVENTION and live runtime serves the exact unit
    const posExec = execLive(posCast.chart, sc.unitId, 'COMPUTED', { underDecision: true });
    assert.ok(
      posExec?.result === 'APPLIES' || posExec?.result === 'APPLIES_UNDER_CONVENTION',
      `${sc.unitId} positive expected APPLIES(_UNDER_CONVENTION), got ${posExec?.result}`,
    );
    const liveIdentified = defaultV3Release.interpretIdentified(sc.pos, { starId: sc.starId, palaceId: sc.palaceId });
    assert.equal(liveIdentified.response.availability, 'released', `${sc.unitId} must be released on positive witness`);
    assert.ok(
      liveIdentified.served.some((row) => row.unitId === sc.unitId),
      `${sc.unitId} must appear in live served units on positive witness`,
    );

    // Negative (absent host): DOES_NOT_APPLY
    const negExec = execLive(negCast.chart, sc.unitId, 'COMPUTED', { underDecision: true });
    assert.equal(negExec?.result, 'DOES_NOT_APPLY', `${sc.unitId} absent host must be DOES_NOT_APPLY`);

    // Host 6-malefic exclusion: EXCLUDED
    const exclExec = execLive(exclCast.chart, sc.unitId, 'COMPUTED', { underDecision: true });
    assert.equal(exclExec?.result, 'EXCLUDED', `${sc.unitId} host 6-malefic witness must be EXCLUDED`);

    // Opposite-palace malefic or 7-auxiliary: UNRESOLVED
    const unresExec = execLive(unresCast.chart, sc.unitId, 'COMPUTED', { underDecision: true });
    assert.equal(unresExec?.result, 'UNRESOLVED', `${sc.unitId} opposite-malefic / 7-aux witness must be UNRESOLVED`);

    // Fail-closed without capability
    assert.equal(execNone(posCast.chart, sc.unitId, 'COMPUTED', { underDecision: true }), null);

    // Fail-closed on BOUNDARY_UNCERTAIN calendar
    assert.equal(execLive(posCast.chart, sc.unitId, 'BOUNDARY_UNCERTAIN', { underDecision: true }), null);
  }

  // P2:cu_mon:quan_loc:2 Dậu (branchId 10) vs Mão (branchId 4) clean partition from P2:cu_mon:quan_loc:1
  const cuMon2 = P8B_CASES.find((c) => c.unitId === 'P2:cu_mon:quan_loc:2');
  const dauCast = normalizedChartCastOf(cuMon2.pos);
  const maoCast = normalizedChartCastOf(cuMon2.maoNeg);
  assert.equal(dauCast.chart.palaces.find((p) => p.functionId === 'quan_loc').branchId, 10);
  assert.equal(maoCast.chart.palaces.find((p) => p.functionId === 'quan_loc').branchId, 4);
  assert.equal(execLive(maoCast.chart, 'P2:cu_mon:quan_loc:2', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');
  assert.equal(execLive(dauCast.chart, 'P2:cu_mon:quan_loc:1', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');
  const maoLive = defaultV3Release.interpretIdentified(cuMon2.maoNeg, { starId: 'cu_mon', palaceId: 'quan_loc' });
  assert.equal(maoLive.served.some((row) => row.unitId === 'P2:cu_mon:quan_loc:2'), false);
});

test('3: plain-Vietnamese P2-HAO & MDC-D3/1#L-10 disclosures on thai_am:phu_the:2 & thai_duong:phuc_duc:3, plus verbatim J2:601 & J2:604 notices on thien_phu:tu_tuc:2', () => {
  for (const uid of ['P2:thai_am:phu_the:2', 'P2:thai_duong:phuc_duc:3']) {
    const cand = CANDIDATES_BY_ID.get(tokenOf(uid));
    assert.ok(cand, `missing ${uid}`);
    const excl = cand.publicContent.exclusionVi ?? '';
    const allText = servedTexts(cand.publicContent).join('\n');

    // P2-HAO plain-Vietnamese disclosure
    assert.match(excl, /Đại Hao hoặc Tiểu Hao/u, `${uid} missing Đại Hao / Tiểu Hao disclosure`);
    assert.match(excl, /không tính Phá Quân là “Hao”/u, `${uid} missing Phá Quân non-Hao disclosure`);
    assert.match(excl, /chỉ tính Đại Hao/u, `${uid} missing Đại-Hao-only school disclosure`);

    // MDC-D3/1#L-10 plain-Vietnamese disclosure
    assert.match(excl, /Hóa Kỵ của lá số gốc theo thiên can năm sinh/u, `${uid} missing natal Hóa Kỵ disclosure`);
    assert.match(excl, /Đà La/u, `${uid} missing minority Đà La reading disclosure`);
    assert.match(excl, /cả năm bảng đã đăng ký/u, `${uid} missing 5-table unanimity disclosure`);
    assert.match(excl, /can Canh Hóa Kỵ giữa Thiên Tướng và Thiên Đồng/u, `${uid} missing Canh Hóa Kỵ dispute disclosure`);

    // Must never falsely assert 10-stem unanimity
    assert.equal(/đồng thuận mười can/iu.test(allText), false, `${uid} must not assert đồng thuận mười can`);
  }

  // Verbatim J2:601 (OD-H5-SCOPE-01) and J2:604 notices on P2:thien_phu:tu_tuc:2
  const tpTuTuc2 = CANDIDATES_BY_ID.get(tokenOf('P2:thien_phu:tu_tuc:2'));
  assert.ok(tpTuTuc2);
  const notice = tpTuTuc2.publicContent.relationNoticeVi ?? '';
  assert.ok(
    notice.includes(SECTION_SCOPE_NOTICES.tu_tuc.text),
    'P2:thien_phu:tu_tuc:2 must carry verbatim J2:601 SECTION_SCOPE_NOTICES.tu_tuc.text',
  );
  assert.ok(
    notice.includes('Lời cổ nhân của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2): sách viết rằng chuyên xem hình sát thủ bản cung mà không có chế hóa tương sinh thì sách luận là tất yếu tuyệt tự, không có con nối dõi.'),
    'P2:thien_phu:tu_tuc:2 must carry verbatim J2:604 notice',
  );
});

test('4: live HTTP POST /api/released-interpretations/v3 serves all 14 new P8B units cleanly and fails closed on uncertain calendar', async (t) => {
  assert.equal(defaultV3Release.releasedCount(), 1593);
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

  for (const sc of P8B_CASES) {
    const sel = { starId: sc.starId, palaceId: sc.palaceId };
    const body = await postV3(sc.pos, sel);
    assert.equal(body.availability, 'released', `HTTP released expected for ${sc.unitId}`);
    assert.ok(body.interpretations.length >= 1, `HTTP non-empty interpretations expected for ${sc.unitId}`);
    assert.equal(
      body.interpretations.some((it) => it.cohostStarIds?.includes(sc.cohost)),
      true,
      `HTTP response for ${sc.unitId} must include cohost ${sc.cohost}`,
    );

    const negBody = await postV3(sc.negAbsent, sel);
    assert.equal(negBody.availability, 'no_applicable', `HTTP absent negative expected no_applicable for ${sc.unitId}`);
  }

  // Uncertain calendar fail-closed over HTTP
  const uncertainBody = await postV3(
    { year: 1967, month: 7, day: 7, hour: 12, gender: 1, name: '' },
    { starId: 'vu_khuc', palaceId: 'tai_bach' },
  );
  assert.equal(uncertainBody.availability, 'not_evaluable');
  assert.deepEqual(uncertainBody.interpretations, []);
});

test('5: strict prose hygiene (487/230/847/29; offenders=0), historical P8B-07 and exact 224 new WITHHELD registrations', () => {
  const hygiene = evaluateV3ProseHygiene(RELEASE_DOC, { strict: true });
  assert.equal(hygiene.ok, true);
  assert.equal(hygiene.counts.released, 1593);
  assert.equal(hygiene.counts.withheld, LIVE.withheld);
  assert.equal(hygiene.counts.offendingUnits, 0);
  assert.equal(hygiene.metrics.disclosureToBodyRatio.strata.MAJ_EXP.count, 487);
  assert.equal(hygiene.metrics.disclosureToBodyRatio.strata.SUP_EXP.count, 230);
  assert.equal(hygiene.metrics.disclosureToBodyRatio.strata.LEVEL_C.count, 847);
  assert.equal(hygiene.metrics.disclosureToBodyRatio.strata.FORMATION.count, 29);
  assert.equal(487 + 230 + 847 + 29, 1593);

  // P8B-07: retain all eight original holds and the 15 later historical
  // ones (not a count-only assertion); the exact additive source roster is
  // held by the current draft, not publication-authorized.
  assertWithheldOnlySuccessor(RELEASE_DOC, LEDGER_DOC);
  assert.equal(HISTORICAL_WITHHELD_IDS.length, HISTORICAL.withheld);
  assert.equal(new Set(HISTORICAL_WITHHELD_IDS).size, HISTORICAL.withheld);
  assert.equal(NEW_UNIT_IDS.length, 224);
  assert.equal(new Set([...HISTORICAL_WITHHELD_IDS, ...NEW_UNIT_IDS]).size, LIVE.withheld);
  const withheldCandidates = RELEASE_DOC.candidates.filter((c) => c.publication !== 'released');
  const actualWithheldIds = withheldCandidates.map((c) => unitIdOf(c.candidateId)).sort();
  const newIds = new Set(NEW_UNIT_IDS);
  assert.deepEqual(actualWithheldIds.filter(id => !newIds.has(id)), [...HISTORICAL_WITHHELD_IDS].sort());
  assert.deepEqual(actualWithheldIds.filter(id => newIds.has(id)), [...NEW_UNIT_IDS].sort());
  assert.deepEqual(actualWithheldIds, [...HISTORICAL_WITHHELD_IDS, ...NEW_UNIT_IDS].sort());
  for (const c of withheldCandidates) {
    assert.deepEqual(Object.keys(c).sort(), ['candidateId', 'publication']);
    assert.equal(c.publication, 'withheld');
  }

  // Confirm tai_loc_giap_ma:1 stays unserved on its known positive chart (1988-02-15 h=16 M)
  const heldTrace = defaultV3Release.interpretIdentified(
    { year: 1988, month: 2, day: 15, hour: 16, gender: 1, name: '' },
    { starId: 'loc_ton', palaceId: 'menh' },
  );
  assert.equal(heldTrace.served.some((row) => row.unitId === 'P3:formation:tai_loc_giap_ma:1'), false);
});
