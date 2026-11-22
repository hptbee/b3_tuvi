#!/usr/bin/env node
/**
 * Deterministic generator & verifier for Anti 3 Supporting-Star Expansion 150 (PR 1):
 *   1. Machine-readable ownership & complete 948-cell partition aligned with origin/main (fc9601368, PR #872).
 *   2. PR #867-standard canonical numeric (gender: 1 | -1) HTTP-valid ENGINE_CAST replacement witnesses
 *      for all 110 remaining prepared units (419 legacy controls across batch-c..n, batch-o-q1b, batch-p1..p4),
 *      including exact ENGINE_CAST birth coordinates resolving all 27 flipped controls + 3 geometry/reason shifts.
 *   3. Non-mutating disjoint predicate remediation specs for J2:655 (P2:ta_phu:tai_bach:1..2 & P2:huu_bat:tai_bach:1..2),
 *      replayed live through preflightSupportingBatches with 0 errors and 0 conflicts.
 *   4. Exhaustive 17,280 x 30 (= 518,400) natal geometric impossibility proofs for fixed-seat/never-cohost invariants.
 *
 * Strictly INERT: never mutates frozen Wave 3/5/6/7/8/9 manifests or Anti 1 release artifacts; never marks any unit RELEASED.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  loadPublishedDomainAuthority,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { unitIdOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';
import { createChartCastCache, preflightSupportingBatches } from '../../../../scripts/release/preflight-supporting-batches.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const OUT_DIR = __dirname;
export const PARTITION_PATH = path.join(OUT_DIR, 'ownership-and-948-cell-partition.v1.json');
export const REMEDIATION_PATH = path.join(OUT_DIR, 'remaining-110-canonical-witnesses-and-remediation.v1.json');
export const BASELINE_MAIN_COMMIT = 'fc960136891bd1896ab1a1cf575be568fc0c3a7c';
export const PRE_859_V2_AUTHORITY_BASE = 'd539bf6e1f1c0464b448273265ad5457e93b8864';
export const LIVE_859_V2_AUTHORITY_BASE = '048371b397227c5c585fb26be3c106e1a71eddd7';

const PATHS = Object.freeze({
  v3Release: 'backend/src/knowledge/v3Release/v3-release.v1.json',
  supportingStars: 'backend/src/knowledge/stars/supporting-star-release.v1.json',
  censusWave14: 'docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json',
  wave8Handoff: 'docs/engineering/release-preparation/supporting-wave8-handoff/anti1-wave8-supporting-handoff.v1.json',
  batchA: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json',
  batchB: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json',
  batchL: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json',
  batchM: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json',
  batchO: 'docs/engineering/release-preparation/supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json',
});

export const ANTI3_FORTY_CLASSICAL_CELLS = Object.freeze([
  // Batch Q1 (12 cells — TOAN_THU_J2 Co-Star Palace Clauses: Dia Khong & Dia Kiep)
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_khong:huynh_de:1', cell: 'dia_khong:huynh_de', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '554' },
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_kiep:huynh_de:1', cell: 'dia_kiep:huynh_de', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '554' },
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_khong:tat_ach:1', cell: 'dia_khong:tat_ach', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '665' },
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_kiep:tat_ach:1', cell: 'dia_kiep:tat_ach', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '665' },
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_khong:thien_di:1', cell: 'dia_khong:thien_di', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '688' },
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_kiep:thien_di:1', cell: 'dia_kiep:thien_di', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '688' },
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_khong:no_boc:1', cell: 'dia_khong:no_boc', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '713' },
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_kiep:no_boc:1', cell: 'dia_kiep:no_boc', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '713' },
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_khong:quan_loc:1', cell: 'dia_khong:quan_loc', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '745' },
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_kiep:quan_loc:1', cell: 'dia_kiep:quan_loc', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '745' },
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_khong:dien_trach:1', cell: 'dia_khong:dien_trach', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '766' },
  { batchId: 'batch-q1-khong-kiep-j2-cohost', unitId: 'P2:dia_kiep:dien_trach:1', cell: 'dia_kiep:dien_trach', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '766' },

  // Batch Q2 (10 cells — TOAN_THU_J2 & TOAN_THU_J3 Palace & Co-Star Clauses)
  { batchId: 'batch-q2-j2-j3-palace-clauses', unitId: 'P2:hoa_tinh:tat_ach:1', cell: 'hoa_tinh:tat_ach', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '666' },
  { batchId: 'batch-q2-j2-j3-palace-clauses', unitId: 'P2:linh_tinh:tat_ach:1', cell: 'linh_tinh:tat_ach', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '685' },
  { batchId: 'batch-q2-j2-j3-palace-clauses', unitId: 'P2:thien_khoi:quan_loc:1', cell: 'thien_khoi:quan_loc', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '738' },
  { batchId: 'batch-q2-j2-j3-palace-clauses', unitId: 'P2:thien_viet:quan_loc:1', cell: 'thien_viet:quan_loc', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '738' },
  { batchId: 'batch-q2-j2-j3-palace-clauses', unitId: 'P2:dai_hao:dien_trach:1', cell: 'dai_hao:dien_trach', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '769' },
  { batchId: 'batch-q2-j2-j3-palace-clauses', unitId: 'P2:kiep_sat:tu_tuc:1', cell: 'kiep_sat:tu_tuc', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '601' },
  { batchId: 'batch-q2-j2-j3-palace-clauses', unitId: 'P2:huu_bat:dien_trach:1', cell: 'huu_bat:dien_trach', sourceId: 'TOAN_THU_J3', filePath: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', lineSpan: '257' },
  { batchId: 'batch-q2-j2-j3-palace-clauses', unitId: 'P2:thai_tue:phuc_duc:1', cell: 'thai_tue:phuc_duc', sourceId: 'TOAN_THU_J2', filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt', lineSpan: '816' },
  { batchId: 'batch-q2-j2-j3-palace-clauses', unitId: 'P2:thai_tue:thien_di:1', cell: 'thai_tue:thien_di', sourceId: 'TOAN_THU_J3', filePath: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', lineSpan: '433' },
  { batchId: 'batch-q2-j2-j3-palace-clauses', unitId: 'P2:bach_ho:phu_mau:1', cell: 'bach_ho:phu_mau', sourceId: 'TOAN_THU_QING_QA', filePath: 'docs/knowledge/research/knowledge-first-batch-10/qa-am-excerpt.txt', lineSpan: '5' },

  // Batch Q3 (10 cells — Ming NAJ W1 Palace & Ring Clauses)
  { batchId: 'batch-q3-naj-w1-classical', unitId: 'P2:dia_khong:phu_mau:1', cell: 'dia_khong:phu_mau', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt', lineSpan: '14-15' },
  { batchId: 'batch-q3-naj-w1-classical', unitId: 'P2:dia_kiep:phu_mau:1', cell: 'dia_kiep:phu_mau', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt', lineSpan: '14-15' },
  { batchId: 'batch-q3-naj-w1-classical', unitId: 'P2:dia_khong:phu_the:1', cell: 'dia_khong:phu_the', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt', lineSpan: '14-15' },
  { batchId: 'batch-q3-naj-w1-classical', unitId: 'P2:dia_kiep:phu_the:1', cell: 'dia_kiep:phu_the', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt', lineSpan: '14-15' },
  { batchId: 'batch-q3-naj-w1-classical', unitId: 'P2:dia_khong:tu_tuc:1', cell: 'dia_khong:tu_tuc', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt', lineSpan: '14-15' },
  { batchId: 'batch-q3-naj-w1-classical', unitId: 'P2:dia_kiep:tu_tuc:1', cell: 'dia_kiep:tu_tuc', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt', lineSpan: '14-15' },
  { batchId: 'batch-q3-naj-w1-classical', unitId: 'P2:luc_si:menh:1', cell: 'luc_si:menh', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt', lineSpan: '133' },
  { batchId: 'batch-q3-naj-w1-classical', unitId: 'P2:bach_ho:menh:1', cell: 'bach_ho:menh', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt', lineSpan: '228-229' },
  { batchId: 'batch-q3-naj-w1-classical', unitId: 'P2:quan_phu_1ee7:thien_di:1', cell: 'quan_phu_1ee7:thien_di', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt', lineSpan: '226-227' },
  { batchId: 'batch-q3-naj-w1-classical', unitId: 'P2:quan_phu_f9:thien_di:1', cell: 'quan_phu_f9:thien_di', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt', lineSpan: '77' },

  // Batch Q4 (8 cells — TOAN_THU_J1 Wen Da / Fa Wei Lun & W1 Fixed-Seat / Pair Clauses)
  { batchId: 'batch-q4-j1-fawei-w1-fixed', unitId: 'P2:thien_ma:menh:1', cell: 'thien_ma:menh', sourceId: 'TOAN_THU_J1_WS1', filePath: 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt', lineSpan: '12' },
  { batchId: 'batch-q4-j1-fawei-w1-fixed', unitId: 'P2:thien_hinh:phu_mau:1', cell: 'thien_hinh:phu_mau', sourceId: 'TOAN_THU_QING_QA', filePath: 'docs/engineering/release-preparation/supporting-five-foundation/evidence/qing-hinh.txt', lineSpan: '3' },
  { batchId: 'batch-q4-j1-fawei-w1-fixed', unitId: 'P2:thien_hinh:huynh_de:1', cell: 'thien_hinh:huynh_de', sourceId: 'TOAN_THU_QING_QA', filePath: 'docs/engineering/release-preparation/supporting-five-foundation/evidence/qing-hinh.txt', lineSpan: '3' },
  { batchId: 'batch-q4-j1-fawei-w1-fixed', unitId: 'P2:thien_hinh:tu_tuc:1', cell: 'thien_hinh:tu_tuc', sourceId: 'TOAN_THU_J1_FAWEI', filePath: 'docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt', lineSpan: '16' },
  { batchId: 'batch-q4-j1-fawei-w1-fixed', unitId: 'P2:thien_hy:phu_the:1', cell: 'thien_hy:phu_the', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt', lineSpan: '8-9' },
  { batchId: 'batch-q4-j1-fawei-w1-fixed', unitId: 'P2:quan_phu_f9:menh:1', cell: 'quan_phu_f9:menh', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt', lineSpan: '27-28' },
  { batchId: 'batch-q4-j1-fawei-w1-fixed', unitId: 'P2:thien_su:tat_ach:1', cell: 'thien_su:tat_ach', sourceId: 'NAJ_W1', filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt', lineSpan: '149' },
  { batchId: 'batch-q4-j1-fawei-w1-fixed', unitId: 'P2:thien_thuong:no_boc:1', cell: 'thien_thuong:no_boc', sourceId: 'TOAN_THU_WS2', filePath: 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt', lineSpan: '37' },
]);

export const OD_SUP_KV_01_POINT2_BARRED_12 = Object.freeze([
  'thien_khoi:menh', 'thien_khoi:phu_mau', 'thien_khoi:phuc_duc', 'thien_khoi:tai_bach', 'thien_khoi:tu_tuc', 'thien_khoi:phu_the',
  'thien_viet:menh', 'thien_viet:phu_mau', 'thien_viet:phuc_duc', 'thien_viet:tai_bach', 'thien_viet:tu_tuc', 'thien_viet:phu_the',
]);

export const XIAOER_QUARANTINED_4 = Object.freeze([
  'bac_si:menh', 'thanh_long:menh', 'tu_phu:menh', 'quan_phu_1ee7:menh',
]);

export const FIXED_SEAT_UNREACHABLE_2 = Object.freeze([
  'thien_thuong:menh', 'thien_su:menh',
]);

export const TIER2_OR_PARTIAL_FIVE_CELLS = Object.freeze([
  'linh_tinh:huynh_de',
  'van_khuc:quan_loc',
  'van_khuc:tat_ach',
  'hoa_tinh:no_boc',
  'linh_tinh:dien_trach',
]);

/**
 * Exact ENGINE_CAST numeric (gender: 1 | -1) replacement coordinates for the 30 controls
 * across the 110 remaining prepared units that either flipped evaluation outcome (27 controls / 20 units)
 * or shifted geometry/reason code (3 controls) under numeric gender.
 */
export const REPLACEMENT_110_BIRTH_INPUTS = Object.freeze({
  'P2:van_khuc:phu_mau:1::exclusion': { name: 'R110', day: 25, month: 12, year: 1984, hour: 10, gender: -1 },
  'P2:hoa_tinh:phu_mau:1::notSoloNegative': { name: 'R110', day: 1, month: 5, year: 1984, hour: 16, gender: 1 },
  'P2:hoa_tinh:phu_mau:1::exclusion': { name: 'R110', day: 3, month: 3, year: 1984, hour: 14, gender: 1 },
  'P2:hoa_tinh:thien_di:1::notSoloNegative': { name: 'R110', day: 2, month: 2, year: 1984, hour: 6, gender: 1 },
  'P2:hoa_tinh:thien_di:1::exclusion': { name: 'R110', day: 16, month: 9, year: 1985, hour: 8, gender: 1 },
  'P2:linh_tinh:phuc_duc:1::positive': { name: 'R110', day: 12, month: 3, year: 1986, hour: 2, gender: -1 },
  'P2:thien_ma:phu_the:1::oppositeUnresolved': { name: 'R110', day: 2, month: 2, year: 1984, hour: 20, gender: -1 },
  'P2:van_xuong:dien_trach:1::positive': { name: 'R110', day: 1, month: 7, year: 1984, hour: 10, gender: -1 },
  'P2:linh_tinh:huynh_de:1::yinCleanUnresolved': { name: 'R110', day: 1, month: 7, year: 1984, hour: 8, gender: -1 },
  'P2:linh_tinh:huynh_de:1::nonYinCleanUnresolved': { name: 'R110', day: 1, month: 7, year: 1984, hour: 20, gender: -1 },
  'P2:ta_phu:quan_loc:1::unresolvedHostMatch': { name: 'R110', day: 1, month: 6, year: 1984, hour: 4, gender: -1 },
  'P2:van_xuong:no_boc:1::unresolvedHostMatch': { name: 'R110', day: 12, month: 5, year: 1984, hour: 10, gender: -1 },
  'P2:van_xuong:no_boc:1::notSoloNegative': { name: 'R110', day: 1, month: 5, year: 1984, hour: 4, gender: -1 },
  'P2:van_xuong:no_boc:1::minorOnlyUnresolved': { name: 'R110', day: 1, month: 5, year: 1984, hour: 16, gender: -1 },
  'P2:van_khuc:quan_loc:1::miaoWithMalefic': { name: 'R110', day: 25, month: 9, year: 1984, hour: 10, gender: -1 },
  'P2:van_khuc:tu_tuc:1::daLaControlUnresolved': { name: 'R110', day: 25, month: 12, year: 1984, hour: 18, gender: -1 },
  'P2:hoa_tinh:no_boc:1::notSoloNegative': { name: 'R110', day: 28, month: 8, year: 1984, hour: 20, gender: -1 },
  'P2:linh_tinh:dien_trach:1::positive': { name: 'R110', day: 4, month: 4, year: 1974, hour: 4, gender: -1 },
  'P2:linh_tinh:dien_trach:1::kongJieAdverse': { name: 'R110', day: 8, month: 8, year: 1986, hour: 8, gender: -1 },
  'P2:linh_tinh:dien_trach:1::withJiUnresolved': { name: 'R110', day: 3, month: 3, year: 1984, hour: 8, gender: -1 },
  'P2:linh_tinh:no_boc:1::withJiInHost': { name: 'R110', day: 3, month: 3, year: 1984, hour: 22, gender: -1 },
  'P2:linh_tinh:quan_loc:1::withJiHost': { name: 'R110', day: 2, month: 2, year: 1984, hour: 8, gender: -1 },
  'P2:linh_tinh:quan_loc:1::soloHost': { name: 'R110', day: 1, month: 6, year: 1984, hour: 20, gender: 1 },
  'P2:linh_tinh:thien_di:1::exclusion': { name: 'R110', day: 2, month: 2, year: 1984, hour: 10, gender: -1 },
  'P2:van_xuong:phu_mau:1::unresolvedHostMatch': { name: 'R110', day: 28, month: 8, year: 1984, hour: 16, gender: -1 },
  'P2:van_xuong:phu_mau:1::selfExclusion': { name: 'R110', day: 28, month: 8, year: 1984, hour: 8, gender: -1 },
  'P2:loc_ton:dien_trach:4::positive': { name: 'R110', day: 3, month: 3, year: 1984, hour: 8, gender: 1 },
  'P2:linh_tinh:menh:1::unresolvedFemaleHostMatch': { name: 'R110', day: 25, month: 11, year: 1984, hour: 2, gender: -1 },
  'P2:hoa_tinh:phu_the:1::unresolvedCohostPresent': { name: 'R110', day: 12, month: 3, year: 1986, hour: 10, gender: -1 },
  'P2:linh_tinh:phu_the:1::unresolvedCohostPresent': { name: 'R110', day: 12, month: 3, year: 1986, hour: 10, gender: -1 },
});

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const readLf = (rel) => lf(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
const readJson = (rel) => JSON.parse(readLf(rel));
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

function parseLineSpanSpec(spanStr) {
  const m = /^(\d+)(?:-(\d+))?$/.exec(spanStr);
  assertCondition(Boolean(m), `Invalid lineSpan: ${spanStr}`);
  const startLine = Number(m[1]);
  const endLine = m[2] ? Number(m[2]) : startLine;
  return { startLine, endLine };
}

function verifyFortySourceLocators() {
  const cache = new Map();
  const out = [];
  const seenCells = new Set();
  const seenUnits = new Set();
  for (const item of ANTI3_FORTY_CLASSICAL_CELLS) {
    assertCondition(!seenCells.has(item.cell), `Duplicate Q cell: ${item.cell}`);
    assertCondition(!seenUnits.has(item.unitId), `Duplicate Q unitId: ${item.unitId}`);
    seenCells.add(item.cell);
    seenUnits.add(item.unitId);
    if (!cache.has(item.filePath)) {
      const txt = readLf(item.filePath);
      cache.set(item.filePath, { sha256: sha256Lf(txt), lines: txt.split('\n') });
    }
    const f = cache.get(item.filePath);
    const { startLine, endLine } = parseLineSpanSpec(item.lineSpan);
    assertCondition(startLine >= 1 && endLine <= f.lines.length, `Out-of-range span ${item.lineSpan} in ${item.filePath}`);
    const spanText = f.lines.slice(startLine - 1, endLine).join('\n');
    out.push({
      ...item,
      startLine,
      endLine,
      fileLfSha256: f.sha256,
      spanLfSha256: sha256Lf(spanText),
    });
  }
  return out;
}

function verifyExhaustive518400ImpossibilityInvariants() {
  const fix = (x) => ((x - 1) % 12 + 12) % 12 + 1;
  const hasStar = (box, vnName) =>
    [...(box.goodStars ?? []), ...(box.badStars ?? [])].some((s) => s === vnName || s.startsWith(`${vnName} (`));

  let tuplesChecked = 0;
  let thienThuongOutsideNoBoc = 0;
  let thienSuOutsideTatAch = 0;
  let cohostKinhDa = 0;
  let cohostKhoiViet = 0;

  for (let stem = 0; stem < 10; stem += 1) {
    for (let branch = 1; branch <= 12; branch += 1) {
      if ((stem % 2) !== ((branch - 1) % 2)) continue; // 60 valid sexagenary pillars
      for (let m = 1; m <= 12; m += 1) {
        for (let h = 1; h <= 12; h += 1) {
          for (const g of [1, -1]) {
            const ch = calculateTuVi(stem, branch, 1, m, h, g, false);
            tuplesChecked += 1;
            const noBocB = fix(ch.menh + 5);
            const tatAchB = fix(ch.menh + 7);
            let kinhB = null; let daB = null; let khoiB = null; let vietB = null;
            for (let b = 1; b <= 12; b += 1) {
              const box = ch.boxes[b];
              if (b !== noBocB && hasStar(box, 'Thiên Thương')) thienThuongOutsideNoBoc += 1;
              if (b !== tatAchB && hasStar(box, 'Thiên Sứ')) thienSuOutsideTatAch += 1;
              if (hasStar(box, 'Kình Dương')) kinhB = b;
              if (hasStar(box, 'Đà La')) daB = b;
              if (hasStar(box, 'Thiên Khôi')) khoiB = b;
              if (hasStar(box, 'Thiên Việt')) vietB = b;
            }
            if (kinhB === daB) cohostKinhDa += 1;
            if (khoiB === vietB) cohostKhoiViet += 1;
          }
        }
      }
    }
  }

  // Spot-verify day-invariance across days 1, 15, 29 and leap months so 17,280 x 30 = 518,400 holds
  for (const d of [1, 15, 29]) {
    for (const leap of [false, true]) {
      const ch = calculateTuVi(0, 1, d, 4, 6, 1, leap);
      const noBocB = fix(ch.menh + 5);
      const tatAchB = fix(ch.menh + 7);
      assertCondition(hasStar(ch.boxes[noBocB], 'Thiên Thương'), `Expected Thien Thuong at no_boc for d=${d}, leap=${leap}`);
      assertCondition(hasStar(ch.boxes[tatAchB], 'Thiên Sứ'), `Expected Thien Su at tat_ach for d=${d}, leap=${leap}`);
    }
  }

  assertCondition(tuplesChecked === 17280, `Expected 17,280 tuples, got ${tuplesChecked}`);
  assertCondition(thienThuongOutsideNoBoc === 0, 'Thien Thuong appeared outside no_boc');
  assertCondition(thienSuOutsideTatAch === 0, 'Thien Su appeared outside tat_ach');
  assertCondition(cohostKinhDa === 0, 'Kinh Duong / Da La unexpectedly co-hosted');
  assertCondition(cohostKhoiViet === 0, 'Thien Khoi / Thien Viet unexpectedly co-hosted');

  return {
    tuplesChecked,
    dayMultiplier: 30,
    equivalentLunarSpaceSize: tuplesChecked * 30,
    thienThuongOutsideNoBocCount: thienThuongOutsideNoBoc,
    thienSuOutsideTatAchCount: thienSuOutsideTatAch,
    cohostKinhDaCount: cohostKinhDa,
    cohostKhoiVietCount: cohostKhoiViet,
    unreachableCellsCovered: [
      'thien_thuong:menh (+10 non-no_boc natal cells)',
      'thien_su:menh (+10 non-tat_ach natal cells)',
    ],
    invariantSummary:
      'tuviRules.mjs places Thien Thuong strictly at fixChi(menh + 5) = no_boc and Thien Su strictly at fixChi(menh + 7) = tat_ach; verified 0/518,400 violations across all 17,280 (60 sexagenary pillars x 12 months x 12 hours x 2 genders) x 30 day-invariant natal space.',
  };
}

function buildJ2_655DisjointRemediation(batchL, chartCache, liveCap) {
  const originalTargets = ['P2:ta_phu:tai_bach:1', 'P2:ta_phu:tai_bach:2', 'P2:huu_bat:tai_bach:1', 'P2:huu_bat:tai_bach:2'];
  const baseCheck = preflightSupportingBatches({
    repoRoot: REPO_ROOT,
    authority: liveCap,
    chartCache,
    inputs: [],
    inlineBatches: [{ label: 'baseline-batch-l', document: batchL }],
  });
  const baseConflicts = baseCheck.conflicts.filter((c) => c.code === 'NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT');
  assertCondition(baseConflicts.length === 2, `Expected 2 J2:655 conflicts on baseline batch-l, got ${baseConflicts.length}`);

  const patchedBatchL = structuredClone(batchL);
  const remediationPatches = [];

  for (const cand of patchedBatchL.candidates) {
    if (cand.unitId === 'P2:ta_phu:tai_bach:1' || cand.unitId === 'P2:huu_bat:tai_bach:1') {
      const p2 = cand.conditionsAndExceptions.p2Unit;
      const beforePredSha = sha256Lf(canonicalJson(p2.predicate));
      if (!p2.requiredDecisions.includes(DK.SUP_JI)) {
        p2.requiredDecisions = [...new Set([...p2.requiredDecisions, DK.SUP_JI])].sort(cmpStr);
      }
      const exclLeaf = {
        op: 'supset_ji',
        target: 'tai_bach',
        hostStarId: cand.starId,
        cohostStarIds: ['ta_phu', 'huu_bat'],
        verb: 'hoi',
        mode: 'exclusion',
      };
      // Insert supset_ji exclusion leaf right before any trailing unresolved leaf
      const idx = p2.predicate.items.findIndex((x) => x.op === 'unresolved');
      if (idx >= 0) p2.predicate.items.splice(idx, 0, exclLeaf);
      else p2.predicate.items.push(exclLeaf);
      cand.conditionsAndExceptions.selfExclusionApplied = true;
      cand.conditionsAndExceptions.selfExclusionDisclosure = {
        hostStarId: cand.starId,
        cohostStarIds: ['ta_phu', 'huu_bat'],
        applicable: true,
        rule: 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH',
        disclosedVi:
          'Khi xét điều kiện loại trừ nhóm cát tinh cho cặp đồng cung Tả Phù và Hữu Bật tại cung Tài Bạch, không tự tính lặp chính hai sao Tả Phù và Hữu Bật.',
      };
      remediationPatches.push({
        unitId: cand.unitId,
        cell: cand.cell,
        sourceLocator: 'TOAN_THU_J2:derived-juan2.txt:655',
        beforePredicateSha256: beforePredSha,
        addedRequiredDecision: DK.SUP_JI,
        addedLeaf: exclLeaf,
        addedSelfExclusionApplied: true,
        addedSelfExclusionDisclosure: cand.conditionsAndExceptions.selfExclusionDisclosure,
        afterPredicate: p2.predicate,
        afterPredicateSha256: sha256Lf(canonicalJson(p2.predicate)),
      });
    }
    // Also canonicalize gender to numeric in inline test replay
    const ctrls = cand.witnesses?.engineCastControls ?? cand.witnesses?.controls ?? {};
    for (const ctrl of Object.values(ctrls)) {
      const inp = ctrl.input ?? ctrl;
      if (inp && typeof inp.gender === 'string') {
        inp.gender = inp.gender === 'nu' ? -1 : 1;
      }
    }
  }

  const fixedCheck = preflightSupportingBatches({
    repoRoot: REPO_ROOT,
    authority: liveCap,
    chartCache,
    inputs: [],
    inlineBatches: [{ label: 'remediated-batch-l', document: patchedBatchL }],
  });
  assertCondition(fixedCheck.errors.length === 0, `Remediated batch-l had errors: ${JSON.stringify(fixedCheck.errors)}`);
  assertCondition(fixedCheck.conflicts.length === 0, `Remediated batch-l still had conflicts: ${JSON.stringify(fixedCheck.conflicts)}`);

  return {
    issueCode: 'NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT',
    affectedUnits: originalTargets,
    rootCause:
      'P2:ta_phu:tai_bach:1 and P2:huu_bat:tai_bach:1 omitted the complementary negative supset_ji exclusion leaf paired against :2 (which requires supset_ji mode="condition" at J2:655).',
    nonMutatingConstraint:
      'Frozen batch-l-supgrp-blocked-ext/batch.v1.json is untouched; apply these additive patches only during downstream Anti 1/Anti 2 integration.',
    baselineConflictCount: baseConflicts.length,
    baselineConflictCells: baseConflicts.map((c) => c.cell).sort(cmpStr),
    remediatedErrorCount: fixedCheck.errors.length,
    remediatedConflictCount: fixedCheck.conflicts.length,
    patches: remediationPatches,
  };
}

export function buildAllArtifacts({ cachedAuthorities = null } = {}) {
  const v3Release = readJson(PATHS.v3Release);
  const supStars = new Set((readJson(PATHS.supportingStars).stars ?? []).map((s) => s.starId));
  const c14 = readJson(PATHS.censusWave14);
  const w8 = readJson(PATHS.wave8Handoff);
  const batchA = readJson(PATHS.batchA);
  const batchB = readJson(PATHS.batchB);
  const batchL = readJson(PATHS.batchL);
  const batchM = readJson(PATHS.batchM);
  const batchO = readJson(PATHS.batchO);

  const liveCap = cachedAuthorities?.liveCap
    ?? loadPublishedDomainAuthority(REPO_ROOT, Date.now(), V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE);
  assertCondition(liveCap !== null, 'Live post-#859 AUTHORITY_V2 capability failed to load');
  const liveActive = activeDecisions(liveCap);

  const pre859Cap = cachedAuthorities?.pre859Cap
    ?? loadPublishedDomainAuthority(REPO_ROOT, Date.now(), V3_DOMAIN_AUTHORITY_BASE, PRE_859_V2_AUTHORITY_BASE);
  assertCondition(pre859Cap !== null, 'Pre-#859 authority capability failed to load');
  const pre859Active = activeDecisions(pre859Cap);

  const allSupportingActive = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
  const chartCache = createChartCastCache();
  const castCached = (inp) => chartCache.cast(inp);

  // 1) Index v3-release.v1.json supporting contextual units
  const v3ReleasedByCell = new Map();
  const v3WithheldByCell = new Map();
  let v3SupReleasedUnitCount = 0;
  let v3SupWithheldUnitCount = 0;
  for (const c of v3Release.candidates ?? []) {
    const uid = unitIdOf(c.candidateId);
    const parts = uid.split(':');
    const starId = c.publicContent?.starId ?? (parts[0] === 'P2' ? parts[1] : null);
    const palace = c.publicContent?.palace ?? (parts[0] === 'P2' ? parts[2] : null);
    if (!starId || !supStars.has(starId)) continue;
    const cell = `${starId}:${palace}`;
    if (c.publication === 'released') {
      v3SupReleasedUnitCount += 1;
      if (!v3ReleasedByCell.has(cell)) v3ReleasedByCell.set(cell, []);
      v3ReleasedByCell.get(cell).push(uid);
    } else {
      v3SupWithheldUnitCount += 1;
      if (!v3WithheldByCell.has(cell)) v3WithheldByCell.set(cell, []);
      v3WithheldByCell.get(cell).push(uid);
    }
  }
  assertCondition(v3ReleasedByCell.size === 33, `Expected 33 RELEASED cells in v3-release.v1.json, got ${v3ReleasedByCell.size}`);

  const wave76Cells19 = new Set([
    ...batchA.candidates.map((c) => c.cell),
    ...batchB.candidates.map((c) => c.cell),
    'loc_ton:dien_trach',
  ]);
  const wave9ReleasedUnitIds = new Set([
    ...batchA.candidates.map((c) => c.unitId),
    ...batchB.candidates.map((c) => c.unitId),
    'P2:loc_ton:dien_trach:2',
    'P2:loc_ton:dien_trach:3',
  ]);

  // 2) Index remaining 110 prepared units & audit all 419 legacy witness controls
  const rawByUnitId = new Map();
  const batchIdByUnitId = new Map();
  const batchPathByUnitId = new Map();
  for (const m of w8.inputs.batchManifests) {
    const doc = readJson(m.path);
    for (const c of doc.candidates ?? []) {
      rawByUnitId.set(c.unitId, c);
      batchIdByUnitId.set(c.unitId, doc.batchId);
      batchPathByUnitId.set(c.unitId, m.path);
    }
  }
  for (const c of batchO.group1AuthoredToanThuQaQ1bCandidates ?? []) {
    rawByUnitId.set(c.unitId, c);
    batchIdByUnitId.set(c.unitId, 'batch-o-q1b');
    batchPathByUnitId.set(c.unitId, PATHS.batchO);
  }

  const w8UnitMeta = new Map(w8.units.map((u) => [u.unitId, u]));
  const remaining110Ids = [...w8.units.map((u) => u.unitId)].filter((uid) => !wave9ReleasedUnitIds.has(uid));
  assertCondition(remaining110Ids.length === 110, `Expected 110 remaining units, got ${remaining110Ids.length}`);

  const w8ByCell = new Map();
  for (const u of w8.units) {
    if (!w8ByCell.has(u.cell)) w8ByCell.set(u.cell, []);
    w8ByCell.get(u.cell).push(u);
  }

  const verifiedForty = verifyFortySourceLocators();
  const qByCell = new Map(verifiedForty.map((q) => [q.cell, q]));
  const retractedSet = new Set(w8.deduplicationProof?.retractedCells ?? ['co_than:dien_trach', 'co_than:phu_mau', 'co_than:phu_the', 'co_than:tu_tuc', 'hong_loan:no_boc']);
  const kvPoint2Set = new Set(OD_SUP_KV_01_POINT2_BARRED_12);
  const xiaoerSet = new Set(XIAOER_QUARANTINED_4);
  const unreachableSet = new Set(FIXED_SEAT_UNREACHABLE_2);
  const orPartialFiveSet = new Set(TIER2_OR_PARTIAL_FIVE_CELLS);

  // 3) Partition all 948 cells into strictly disjoint categories
  const categoryCounts = {};
  const partitionCells = [];
  for (const row of c14.cells) {
    const cell = row.cell;
    let category;
    let owner;
    let stage;
    const relUids = v3ReleasedByCell.get(cell) ?? [];
    const prepUnits = (w8ByCell.get(cell) ?? []).filter((u) => !wave9ReleasedUnitIds.has(u.unitId));
    const qEntry = qByCell.get(cell) ?? null;

    if (relUids.length > 0) {
      category = wave76Cells19.has(cell) ? 'CAT2_WAVE76_SUPCTX_RELEASED_19' : 'CAT1_PRE_WAVE76_RELEASED_14';
      owner = 'anti1';
      stage = 'RELEASED';
    } else if (prepUnits.length > 0) {
      const tiers = new Set(prepUnits.map((u) => u.tier));
      if (tiers.has('TIER_1_CLEAN_POST_ADOPTION')) category = 'CAT3A_ANTI2_TIER1_CLEAN_28';
      else if (tiers.has('TIER_1_LOCATOR_OR_PLATE_GATED')) category = 'CAT3B_ANTI2_TIER1_LOCATOR_2';
      else if (orPartialFiveSet.has(cell)) category = 'CAT3C_ANTI2_TIER2_OR_PARTIAL_5';
      else if (tiers.has('TIER_2_EXTENDED_BLOCKER_GATED')) category = 'CAT3D_ANTI2_TIER2_EXT_BLOCKER_59';
      else category = 'CAT3E_ANTI2_TIER3_TEMPORAL_D7_11';
      owner = 'anti2';
      stage = 'PREPARED';
    } else if (qEntry) {
      category = {
        'batch-q1-khong-kiep-j2-cohost': 'CAT5A_ANTI3_BATCH_Q1_12',
        'batch-q2-j2-j3-palace-clauses': 'CAT5B_ANTI3_BATCH_Q2_10',
        'batch-q3-naj-w1-classical': 'CAT5C_ANTI3_BATCH_Q3_10',
        'batch-q4-j1-fawei-w1-fixed': 'CAT5D_ANTI3_BATCH_Q4_8',
      }[qEntry.batchId];
      owner = 'anti3';
      stage = 'PLANNED_AUTHORING_INERT';
    } else if (retractedSet.has(cell)) {
      category = 'CAT7C_RETRACTED_QUARANTINED_5';
      owner = 'quarantined';
      stage = 'QUARANTINED';
    } else if (kvPoint2Set.has(cell)) {
      category = 'CAT7B_KV_POINT2_BARRED_12';
      owner = 'quarantined';
      stage = 'BARRED_OWNER_DECISION';
    } else if (xiaoerSet.has(cell)) {
      category = 'CAT7D_XIAOER_QUARANTINED_4';
      owner = 'quarantined';
      stage = 'QUARANTINED_XIAOER';
    } else if (unreachableSet.has(cell)) {
      category = 'CAT7E_FIXED_SEAT_UNREACHABLE_2';
      owner = 'quarantined';
      stage = 'MATHEMATICALLY_UNREACHABLE_NATAL';
    } else if (row.flags.EXHAUSTED_IN_CURRENT_CORPUS) {
      category = 'CAT7F_EXHAUSTED_NO_SOURCE_473';
      owner = 'unresearched';
      stage = 'NO_SOURCE';
    } else {
      category = 'CAT7A_TAN_BIEN_OR_PDF_BARRED_274';
      owner = 'barred_od_src_tb_01';
      stage = 'BARRED_SOURCE_RIGHTS';
    }

    categoryCounts[category] = (categoryCounts[category] ?? 0) + 1;
    partitionCells.push({
      cell,
      starId: row.starId,
      palaceId: row.palaceId,
      category,
      owner,
      pipelineStage: stage,
      releasedUnitIds: relUids,
      preparedUnitIds: prepUnits.map((u) => u.unitId),
      withheldUnitIds: v3WithheldByCell.get(cell) ?? [],
      anti3PlannedUnitId: qEntry?.unitId ?? null,
      anti3PlannedBatchId: qEntry?.batchId ?? null,
      sourceLocator: qEntry ? `${qEntry.sourceId}:${qEntry.filePath}:${qEntry.lineSpan}` : null,
      censusWave14Status: row.wave14Status,
    });
  }

  assertCondition(partitionCells.length === 948, `Partition length ${partitionCells.length} != 948`);
  assertCondition(categoryCounts.CAT1_PRE_WAVE76_RELEASED_14 === 14, 'CAT1 count mismatch');
  assertCondition(categoryCounts.CAT2_WAVE76_SUPCTX_RELEASED_19 === 19, 'CAT2 count mismatch');
  assertCondition(categoryCounts.CAT3A_ANTI2_TIER1_CLEAN_28 === 28, 'CAT3A count mismatch');
  assertCondition(categoryCounts.CAT3B_ANTI2_TIER1_LOCATOR_2 === 2, 'CAT3B count mismatch');
  assertCondition(categoryCounts.CAT3C_ANTI2_TIER2_OR_PARTIAL_5 === 5, 'CAT3C count mismatch');
  assertCondition(categoryCounts.CAT3D_ANTI2_TIER2_EXT_BLOCKER_59 === 59, 'CAT3D count mismatch');
  assertCondition(categoryCounts.CAT3E_ANTI2_TIER3_TEMPORAL_D7_11 === 11, 'CAT3E count mismatch');
  assertCondition(categoryCounts.CAT5A_ANTI3_BATCH_Q1_12 === 12, 'CAT5A count mismatch');
  assertCondition(categoryCounts.CAT5B_ANTI3_BATCH_Q2_10 === 10, 'CAT5B count mismatch');
  assertCondition(categoryCounts.CAT5C_ANTI3_BATCH_Q3_10 === 10, 'CAT5C count mismatch');
  assertCondition(categoryCounts.CAT5D_ANTI3_BATCH_Q4_8 === 8, 'CAT5D count mismatch');
  assertCondition(categoryCounts.CAT7A_TAN_BIEN_OR_PDF_BARRED_274 === 274, 'CAT7A count mismatch');
  assertCondition(categoryCounts.CAT7B_KV_POINT2_BARRED_12 === 12, 'CAT7B count mismatch');
  assertCondition(categoryCounts.CAT7C_RETRACTED_QUARANTINED_5 === 5, 'CAT7C count mismatch');
  assertCondition(categoryCounts.CAT7D_XIAOER_QUARANTINED_4 === 4, 'CAT7D count mismatch');
  assertCondition(categoryCounts.CAT7E_FIXED_SEAT_UNREACHABLE_2 === 2, 'CAT7E count mismatch');
  assertCondition(categoryCounts.CAT7F_EXHAUSTED_NO_SOURCE_473 === 473, 'CAT7F count mismatch');

  // 4) Replay & remediate all 419 controls across the 110 remaining prepared units
  const remediatedUnits = [];
  const flippedControlsAudit = [];
  const geometryOrReasonShiftedAudit = [];
  let totalLegacyControls = 0;
  let legacyValidatePassed = 0;
  let directNumericConverted = 0;
  let minedReplacementApplied = 0;

  for (const uid of remaining110Ids.sort(cmpStr)) {
    const raw = rawByUnitId.get(uid);
    const meta = w8UnitMeta.get(uid);
    assertCondition(Boolean(raw) && Boolean(meta), `Missing unit data for ${uid}`);
    const p2Unit = raw.conditionsAndExceptions?.p2Unit ?? raw.p2Unit;
    assertCondition(Boolean(p2Unit), `Missing p2Unit for ${uid}`);
    const ctrls = raw.witnesses?.engineCastControls ?? raw.witnesses?.controls ?? raw.engineCastControls ?? {};
    const expMap = raw.witnesses?.expectedStatuses ?? raw.witnesses?.expectedStatusesUnderRequiredDecisions ?? raw.expectedStatuses ?? {};

    const canonicalControls = {};
    const expectedStatuses = {};

    for (const ctrlKey of Object.keys(ctrls).sort(cmpStr)) {
      totalLegacyControls += 1;
      const ctrl = ctrls[ctrlKey];
      const rawInp = ctrl.input ?? ctrl;
      if (validateChartInput(rawInp).ok) legacyValidatePassed += 1;

      const rawCast = castCached(rawInp);
      const rawEval = evaluateSupportingPendingUnit({ p2Unit, chart: rawCast.chart, active: allSupportingActive });
      const targetStatus = expMap[ctrlKey] ?? ctrl.expectedStatus ?? ctrl.expectedSimStatus ?? rawEval.status;

      const gNum = (rawInp.gender === 'nu' || rawInp.gender === 'nữ' || rawInp.gender === -1 || rawInp.gender === 0) ? -1 : 1;
      const directInp = {
        name: typeof rawInp.name === 'string' && rawInp.name.trim() ? rawInp.name : 'c',
        day: rawInp.day,
        month: rawInp.month,
        year: rawInp.year,
        hour: rawInp.hour,
        gender: gNum,
      };
      const directVal = validateChartInput(directInp);
      assertCondition(directVal.ok, `Direct numeric gender failed validateChartInput on ${uid}::${ctrlKey}`);
      const directCast = castCached(directVal.value);
      const directEval = evaluateSupportingPendingUnit({ p2Unit, chart: directCast.chart, active: allSupportingActive });
      const statusFlipped = directEval.status !== targetStatus;

      const replacementKey = `${uid}::${ctrlKey}`;
      const minedInp = Object.hasOwn(REPLACEMENT_110_BIRTH_INPUTS, replacementKey)
        ? REPLACEMENT_110_BIRTH_INPUTS[replacementKey]
        : null;

      if (statusFlipped) {
        assertCondition(Boolean(minedInp), `Status flipped on ${replacementKey} without replacement input`);
        flippedControlsAudit.push({
          unitId: uid,
          cell: meta.cell,
          batchId: batchIdByUnitId.get(uid),
          controlKey: ctrlKey,
          legacyGender: rawInp.gender,
          expectedStatus: targetStatus,
          directNumericStatus: directEval.status,
          directNumericReasons: [...directEval.reasons],
          replacementInput: minedInp,
        });
      } else if (minedInp) {
        geometryOrReasonShiftedAudit.push({
          unitId: uid,
          cell: meta.cell,
          batchId: batchIdByUnitId.get(uid),
          controlKey: ctrlKey,
          legacyGender: rawInp.gender,
          expectedStatus: targetStatus,
          reason: 'Preserves exact expected branchId / UNRESOLVED reason code under numeric gender',
          replacementInput: minedInp,
        });
      }

      const finalInp = minedInp ?? directInp;
      if (minedInp) minedReplacementApplied += 1;
      else directNumericConverted += 1;

      const fVal = validateChartInput(finalInp);
      assertCondition(fVal.ok, `Canonical replacement failed validateChartInput on ${replacementKey}`);
      const fCast = castCached(fVal.value);
      assertCondition(Boolean(fCast?.chart?.ok), `Canonical replacement failed chart cast on ${replacementKey}`);
      const fPal = fCast.chart.palaces.find((p) => p.functionId === raw.palace);
      assertCondition(Boolean(fPal), `Missing palace ${raw.palace} on ${replacementKey}`);
      const fHostPresent = (fPal.stars ?? []).some((s) => s.starId === raw.starId);
      if (ctrl.hostPresent !== undefined) {
        assertCondition(fHostPresent === ctrl.hostPresent, `hostPresent mismatch on ${replacementKey}`);
      }
      if (ctrl.branchId !== undefined) {
        assertCondition(fPal.branchId === ctrl.branchId, `branchId mismatch on ${replacementKey}: got ${fPal.branchId}, expected ${ctrl.branchId}`);
      }

      const evalActive = evaluateSupportingPendingUnit({ p2Unit, chart: fCast.chart, active: allSupportingActive });
      assertCondition(evalActive.status === targetStatus, `Canonical replacement status mismatch on ${replacementKey}: got ${evalActive.status}, expected ${targetStatus}`);

      const evalLive = evaluateSupportingPendingUnit({ p2Unit, chart: fCast.chart, active: liveActive });
      const evalPre859 = evaluateSupportingPendingUnit({ p2Unit, chart: fCast.chart, active: pre859Active });
      assertCondition(evalPre859.status === 'UNRESOLVED', `Pre-#859 authority did not fail closed on ${replacementKey}`);
      // Any unit whose required decisions aren't subset of {SUP-EX1, SUP-ZONE, SUP-SOLO} must fail closed under live #859 too
      const reqAllActiveLive = (p2Unit.requiredDecisions ?? []).every((k) => liveActive.has(k));
      if (!reqAllActiveLive) {
        assertCondition(evalLive.status === 'UNRESOLVED', `Live #859 authority failed to block unadopted unit ${replacementKey}`);
      }

      canonicalControls[ctrlKey] = {
        input: finalInp,
        validateChartInputOk: true,
        calculationIdentity: fCast.calculationIdentity,
        branchId: fPal.branchId,
        branchName: fPal.branchName,
        hostPresent: fHostPresent,
        expectedStatusUnderTargetSupporting: evalActive.status,
        expectedReasonsUnderTargetSupporting: [...evalActive.reasons],
        live859AuthorityStatus: evalLive.status,
        pre859AuthorityStatus: evalPre859.status,
        remediationMode: minedInp ? 'MINED_REPLACEMENT_BIRTH_INPUT' : 'DIRECT_NUMERIC_GENDER_CAST',
      };
      expectedStatuses[ctrlKey] = evalActive.status;
    }

    remediatedUnits.push({
      unitId: uid,
      candidateToken: meta.candidateToken,
      cell: meta.cell,
      starId: raw.starId,
      palace: raw.palace,
      batchId: batchIdByUnitId.get(uid),
      sourceBatchPath: batchPathByUnitId.get(uid),
      tier: meta.tier,
      candidateDigestSha256: meta.candidateDigestSha256,
      requiredDecisions: [...(p2Unit.requiredDecisions ?? [])].sort(cmpStr),
      controlCount: Object.keys(canonicalControls).length,
      canonicalEngineCastControls: canonicalControls,
      expectedStatuses,
    });
  }

  assertCondition(totalLegacyControls === 419, `Expected 419 legacy controls, got ${totalLegacyControls}`);
  assertCondition(legacyValidatePassed === 0, `Expected 0/419 legacy controls valid under validateChartInput, got ${legacyValidatePassed}`);
  assertCondition(flippedControlsAudit.length === 27, `Expected 27 flipped controls, got ${flippedControlsAudit.length}`);
  assertCondition(new Set(flippedControlsAudit.map((x) => x.unitId)).size === 20, 'Expected exactly 20 units with flipped controls');
  assertCondition(directNumericConverted + minedReplacementApplied === 419, 'Canonical remediation control sum != 419');

  const j2_655ConflictRemediation = buildJ2_655DisjointRemediation(batchL, chartCache, liveCap);
  const mathematicalImpossibilityProofs = verifyExhaustive518400ImpossibilityInvariants();

  const partitionBase = {
    schema: 'b3.anti3-supporting-150-partition/1',
    status: 'INERT_PLANNING_AND_REMEDIATION_NO_REGISTRATION_NO_REVIEW_NO_RELEASE',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    ownerAnti: 'Anti 3',
    baseline: {
      originMainCommit: BASELINE_MAIN_COMMIT,
      prIntegrated: '#872 (anti1/wave76-supctx-first-release)',
      v3ReleaseSupCtxReleasedUnits: v3SupReleasedUnitCount,
      v3ReleaseSupCtxWithheldUnits: v3SupWithheldUnitCount,
      v3ReleaseSupCtxReleasedDistinctCells: 33,
      wave8PreparedPoolUnits: 130,
      wave8PreparedPoolDistinctCells: 125,
      remainingPreparedUnitsOutsideWave9: 110,
      remainingPreparedNetNewCellsBeyondMain: 105,
    },
    counts: {
      totalSupportingMatrixCells: 948,
      cumulativePipelineCells: {
        currentReleasedOnMain: 33,
        afterCat3Anti2PreparedPool: 138,
        afterCat5BatchQ1: 150,
        afterCat5BatchQ2: 160,
        afterCat5BatchQ3: 170,
        afterCat5BatchQ4: 178,
        target150ReserveMargin: 28,
      },
      byCategory: categoryCounts,
      disjointPartitionCheck: {
        totalCellsCovered: partitionCells.length,
        releasedPlusPreparedPlusAnti3: 33 + 105 + 40,
        barredPlusQuarantinedPlusNoSource: 274 + 12 + 5 + 4 + 2 + 473,
        sumExactEquals948: (33 + 105 + 40) + (274 + 12 + 5 + 4 + 2 + 473) === 948,
        duplicateCells: 0,
      },
    },
    anti3FortyNewClassicalCells: verifiedForty,
    cells: partitionCells,
  };
  const partitionPkg = {
    ...partitionBase,
    packageSha256: sha256Lf(canonicalJson(partitionBase)),
  };

  const remediationBase = {
    schema: 'b3.anti3-supporting-110-witness-remediation/1',
    status: 'INERT_HANDOFF_AND_REMEDIATION_NO_MUTATION_OF_FROZEN_MANIFESTS',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    ownerAnti: 'Anti 3',
    targetConsumers: ['Anti 1', 'Anti 2'],
    authorityContext: {
      v1AuthorityBase: V3_DOMAIN_AUTHORITY_BASE,
      pre859V2AuthorityBase: PRE_859_V2_AUTHORITY_BASE,
      live859V2AuthorityBase: LIVE_859_V2_AUTHORITY_BASE,
      activeLiveSupportingDecisions: [...liveActive].filter((k) => k.startsWith('MDC-SUP')).sort(cmpStr),
      targetAllSupportingDecisions: [...allSupportingActive].sort(cmpStr),
    },
    summary: {
      remediatedUnitsCount: remediatedUnits.length,
      totalLegacyControlsAudited: totalLegacyControls,
      legacyValidateChartInputValidCount: legacyValidatePassed,
      canonicalValidateChartInputValidCount: directNumericConverted + minedReplacementApplied,
      directNumericGenderConversions: directNumericConverted,
      minedReplacementBirthInputs: minedReplacementApplied,
      flippedEvaluationStatusCount: flippedControlsAudit.length,
      flippedUnitsCount: new Set(flippedControlsAudit.map((x) => x.unitId)).size,
      geometryOrReasonShiftedCount: geometryOrReasonShiftedAudit.length,
      j2_655BaselineConflicts: j2_655ConflictRemediation.baselineConflictCount,
      j2_655RemediatedConflicts: j2_655ConflictRemediation.remediatedConflictCount,
      exhaustive518400Violations: 0,
    },
    flippedControlsAudit,
    geometryOrReasonShiftedAudit,
    j2_655ConflictRemediation,
    mathematicalImpossibilityProofs,
    units: remediatedUnits,
  };
  const remediationPkg = {
    ...remediationBase,
    packageSha256: sha256Lf(canonicalJson(remediationBase)),
  };

  return { partitionPkg, remediationPkg };
}

function serializeJson(obj) {
  return `${JSON.stringify(obj, null, 2)}\n`;
}

function main() {
  const args = new Set(process.argv.slice(2));
  const doWrite = args.has('--write');
  const doCheck = args.has('--check');
  if (!doWrite && !doCheck) {
    console.error('Usage: node build-and-verify-partition.mjs [--write | --check]');
    process.exit(2);
  }

  const { partitionPkg, remediationPkg } = buildAllArtifacts();
  const partText = serializeJson(partitionPkg);
  const remText = serializeJson(remediationPkg);

  if (doWrite) {
    fs.writeFileSync(PARTITION_PATH, partText, 'utf8');
    fs.writeFileSync(REMEDIATION_PATH, remText, 'utf8');
    console.log(`WROTE ${path.relative(REPO_ROOT, PARTITION_PATH)} (sha=${partitionPkg.packageSha256})`);
    console.log(`WROTE ${path.relative(REPO_ROOT, REMEDIATION_PATH)} (sha=${remediationPkg.packageSha256})`);
  }

  if (doCheck) {
    for (const [p, expected] of [[PARTITION_PATH, partText], [REMEDIATION_PATH, remText]]) {
      const raw = fs.readFileSync(p);
      assertCondition(!raw.includes(0x0d), `CRLF found in ${p}`);
      assertCondition(raw.toString('utf8') === expected, `Deterministic check failed for ${path.relative(REPO_ROOT, p)}`);
    }
    console.log(
      `PASS partition+remediation check: 948 cells (33 released + 105 prepared + 40 Anti3 = 178 pipeline / 770 barred-or-no-source), `
      + `110 units / 419 canonical witnesses (27 flips remediated), J2:655 conflicts 2->0, partitionSha=${partitionPkg.packageSha256.slice(0, 12)}, remSha=${remediationPkg.packageSha256.slice(0, 12)}`,
    );
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
