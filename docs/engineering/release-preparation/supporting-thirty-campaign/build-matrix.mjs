#!/usr/bin/env node
// Deterministic builder & LF-check tool for the 30 Supporting Stars x 12 Palaces (360-cell) campaign matrix.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../..');
const out = resolve(here, 'matrix.json');

const paths = {
  census: 'docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json',
  queue: 'docs/engineering/release-preparation/supporting-wave7-release-queue/wave7-release-queue.generated.json',
  batchO: 'docs/engineering/release-preparation/supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json',
  amendment: 'docs/knowledge/research/phutinh-sources-wave4-amendment/amendments.authored.json',
  v3: 'backend/src/knowledge/v3Release/v3-release.v1.json',
  batchP1: 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p1-yang-tuo-j2/batch.v1.json',
  batchP2: 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p2-huo-ling-j2/batch.v1.json',
  batchP3: 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p3-kong-jie-j3/batch.v1.json',
  batchP4: 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p4-dau-quan-j2-temporal/batch.v1.json',
};

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (relPath) => createHash('sha256').update(lf(readFileSync(resolve(root, relPath), 'utf8')), 'utf8').digest('hex');

const data = Object.fromEntries(
  Object.entries(paths).map(([key, relPath]) => [key, JSON.parse(lf(readFileSync(resolve(root, relPath), 'utf8')))]),
);

if (sha256Lf(paths.v3) !== data.queue.v3ReleaseBaseline.v3ReleaseLfSha256) {
  throw new Error('Wave 7 queue does not match current V3 release artifact');
}

const stars = [
  'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet',
  'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh',
  'loc_ton', 'dia_khong', 'dia_kiep', 'thien_ma', 'thien_hinh', 'thien_dieu',
  'thai_tue', 'tue_pha', 'tuong_quan', 'phuc_binh', 'dao_hoa', 'hong_loan',
  'dau_quan', 'thien_khoc', 'thien_hu', 'dai_hao', 'tieu_hao', 'co_than',
  'qua_tu', 'kiep_sat',
];
const palaces = [
  'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
  'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
];

const NON_INDIVIDUAL_OR_CORRUPT_CLASSICAL = Object.freeze({
  'huu_bat:dien_trach': 'J3:257 compound co-host passage with ta_phu (already prepared on ta_phu); joint-only vs individual scope blocked.',
  'dai_hao:dien_trach': 'J2:769 compound Dai Hao / Tieu Hao entry; joint pair scope unresolved.',
  'kiep_sat:tu_tuc': 'J2:601 shared Tu Tuc preamble / compound token; no dedicated single-star Tử Tức entry.',
  'linh_tinh:tat_ach': 'J2:685 (羊鈴) corrupt single-star variant token with no NAJ W1 folio restoration.',
  'thai_tue:phuc_duc': 'J2:816 yearly/temporal Tai Sui pointer (歲君), not fixed natal palace occupancy.',
  'thai_tue:thien_di': 'J3:433 formation couplet reference (巨機酉上), not an individual natal Thai Tue reading.',
  'thien_hinh:phu_mau': 'J1 天刑 Q&A Mệnh/Thân/mixed scope (OD-SUP-THAN-01); no standalone Phụ Mẫu passage.',
  'thien_hinh:huynh_de': 'J1 天刑 Q&A Mệnh/Thân/mixed scope (OD-SUP-THAN-01); no standalone Huynh Đệ passage.',
});

const retracted = new Set(data.amendment.retractedRecords.map((r) => r.cell));
const waveKeys = ['wave2', 'wave3', 'wave4', 'wave5', 'wave6', 'wave7', 'wave8', 'wave9', 'wave10', 'wave11', 'wave12', 'wave13'];

const newBatchMap = new Map();
const newBatchSummaries = [];
for (const batchKey of ['batchP1', 'batchP2', 'batchP3', 'batchP4']) {
  const b = data[batchKey];
  if (!b || !Array.isArray(b.candidates)) throw new Error(`Invalid batch manifest for ${batchKey}`);
  newBatchSummaries.push({
    batchId: b.batchId,
    path: paths[batchKey],
    lfSha256: sha256Lf(paths[batchKey]),
    candidateCount: b.candidateCount,
    distinctCellCount: b.distinctCellCount,
    verifiedWitnessControlCount: b.verifiedWitnessControlCount,
    publication: b.publication,
  });
  for (const cand of b.candidates) {
    if (newBatchMap.has(cand.cell)) {
      throw new Error(`Duplicate cell ${cand.cell} across P1-P4 batches`);
    }
    newBatchMap.set(cand.cell, {
      batchId: b.batchId,
      unitId: cand.unitId,
      requiredDecisions: [...(cand.conditionsAndExceptions?.p2Unit?.requiredDecisions ?? [])].sort(),
      extraBlockers: [...(cand.releaseEligibility?.extraBlockerIds ?? [])].sort(),
      censusClassification: cand.releaseEligibility?.censusClassification ?? null,
    });
  }
}

const DISPOSITION_ORDER = [
  'ALREADY_PREPARED_COHORT',
  'ALREADY_RELEASED_ONLY',
  'ALREADY_BATCH_O_Q1B',
  'NEW_PREPARED_CAMPAIGN_BATCH_P1_P4',
  'RETRACTED_QUARANTINED',
  'BLOCKED_NON_INDIVIDUAL_OR_CORRUPT_CLASSICAL',
  'BLOCKED_OD_SUP_KV_01_POINT_2',
  'BLOCKED_TAN_BIEN_OR_NON_CLASSICAL_SOURCE',
  'EXHAUSTED_ZERO_LEGITIMATE_HITS',
];
const dispositionCounts = Object.fromEntries(DISPOSITION_ORDER.map((k) => [k, 0]));

const cells = [];
for (const star of stars) {
  for (const palace of palaces) {
    const key = `${star}:${palace}`;
    const census = data.census.cells.find((r) => r.cell === key);
    if (!census) throw new Error(`Missing census cell ${key}`);
    const queue = data.queue.preparedCandidates.filter((r) => r.cellKey === key);
    const o = data.batchO.group1AuthoredToanThuQaQ1bCandidates.filter((r) => r.cell === key);
    const registered = data.queue.registeredV3SupportingUnits.filter((r) => r.cellKey === key);
    const newBatch = newBatchMap.get(key) ?? null;

    const retractionBasis = [
      ...(retracted.has(key) ? ['WAVE4_WRONG_STAR_SUBJECT'] : []),
      ...(census.p0Retracted ? ['P0_AUDIT_RETRACTED'] : []),
    ];

    const hasPrepared = queue.length > 0;
    const hasReleased = registered.some((u) => u.publication === 'released');
    const hasBatchOQ1b = o.length > 0;
    const isRetracted = retractionBasis.length > 0;
    const hasNewBatch = newBatch !== null;

    if (hasNewBatch && (hasPrepared || hasReleased || hasBatchOQ1b || isRetracted)) {
      throw new Error(`New batch overlaps existing/retracted disposition on ${key}`);
    }

    let finalDisposition;
    let dispositionReason;
    if (hasPrepared) {
      finalDisposition = 'ALREADY_PREPARED_COHORT';
      dispositionReason = hasReleased
        ? 'Wave 5/6 prepared INERT cohort(s) plus existing RELEASED V3 sibling unit.'
        : registered.some((u) => u.publication !== 'released')
          ? 'Wave 5/6 prepared INERT cohort(s) plus HELD V3 unit (HOLD_DO_NOT_SUBMIT).'
          : 'Wave 5/6 prepared INERT cohort(s) in dependency queue.';
    } else if (hasReleased) {
      finalDisposition = 'ALREADY_RELEASED_ONLY';
      dispositionReason = 'Canonically RELEASED supporting contextual V3 unit (no separate Wave 5/6 prepared cohort).';
    } else if (hasBatchOQ1b) {
      finalDisposition = 'ALREADY_BATCH_O_Q1B';
      dispositionReason = 'Batch O Group 1 authored Toàn Thư Q&A Q1b candidate spec (INERT, pending Mệnh/Thân OD-SUP-THAN-01#Q1b).';
    } else if (isRetracted) {
      finalDisposition = 'RETRACTED_QUARANTINED';
      dispositionReason = `Quarantined due to ${retractionBasis.join(', ')}; never resurrected.`;
    } else if (hasNewBatch) {
      finalDisposition = 'NEW_PREPARED_CAMPAIGN_BATCH_P1_P4';
      dispositionReason = key === 'dau_quan:quan_loc'
        ? `Prepared in ${newBatch.batchId} (${newBatch.unitId}) as temporal-gated Layer-3 J2:764 spec; cross-references SA-09 Group 2 split dossier (T1-3.51 metadata-only under OD-SRC-TB-01) without double-counting.`
        : `Prepared as INERT candidate ${newBatch.unitId} in ${newBatch.batchId}.`;
    } else if (Object.hasOwn(NON_INDIVIDUAL_OR_CORRUPT_CLASSICAL, key)) {
      finalDisposition = 'BLOCKED_NON_INDIVIDUAL_OR_CORRUPT_CLASSICAL';
      dispositionReason = NON_INDIVIDUAL_OR_CORRUPT_CLASSICAL[key];
    } else if (census.wave3Status === 'SOURCE_CAPTURED_BARRED_OD_SUP_KV_01') {
      finalDisposition = 'BLOCKED_OD_SUP_KV_01_POINT_2';
      dispositionReason = 'Barred under OD-SUP-KV-01 point 2 (Khôi–Việt edition/compound gate; zero admissible standalone classical wording).';
    } else if (census.wave14Status === 'SOURCE_RESEARCHED') {
      finalDisposition = 'BLOCKED_TAN_BIEN_OR_NON_CLASSICAL_SOURCE';
      dispositionReason = census.wave2Status === 'SOURCE_READY'
        ? 'SA-09 Group 3 Tân Biên / OD-SUP-THAN-01 cell (metadata-only under OD-SRC-TB-01; zero admissible J1/J2/J3/W1 classical text).'
        : 'Researched Tân Biên / non-classical lead only under OD-SRC-TB-01 and Class D exclusion; zero admissible classical J1/J2/J3/W1 passage.';
    } else if (census.wave14Status === 'EXHAUSTED_ZERO_LEGITIMATE_HITS') {
      finalDisposition = 'EXHAUSTED_ZERO_LEGITIMATE_HITS';
      dispositionReason = 'Exhausted corpus search in Wave 14 with zero admissible hits across Toàn Thư and verified folios.';
    } else {
      throw new Error(`Unclassified cell ${key}: wave14Status=${census.wave14Status}`);
    }

    dispositionCounts[finalDisposition] += 1;

    const rawContracts = [...queue.flatMap((r) => r.requiredContractKeys.requiredContracts), ...o.flatMap((r) => r.requiredContracts)];
    const allReqDecisions = [
      ...queue.flatMap((r) => r.requiredContractKeys.requiredDecisions),
      ...o.flatMap((r) => r.requiredDecisions),
      ...rawContracts.filter((s) => s.includes('#')),
      ...(newBatch?.requiredDecisions ?? []),
    ];

    cells.push({
      cell: key,
      starId: star,
      palaceId: palace,
      censusWave14Status: census.wave14Status,
      earlierStatuses: Object.fromEntries(waveKeys.map((w) => [w, census[`${w}Status`]]).filter(([, v]) => Boolean(v))),
      historicalSourceRetracted: isRetracted,
      retractionBasis,
      p0AuditStatus: census.p0AuditStatus ?? null,
      preparedCohortUnits: queue.map((r) => r.unitId).sort(),
      authoredSpecUnits: o.map((r) => r.unitId).sort(),
      newCampaignBatchId: newBatch?.batchId ?? null,
      newCampaignUnitId: newBatch?.unitId ?? null,
      newBatchExtraBlockers: newBatch?.extraBlockers ?? [],
      registeredUnits: registered.map((r) => ({ unitId: r.unitId, publication: r.publication, digest: r.contentDigest })),
      pendingDecisions: [...new Set(allReqDecisions)].sort(),
      requiredContracts: [...new Set([...rawContracts, ...(newBatch?.requiredDecisions ?? [])].map((s) => s.split('#')[0]))].sort(),
      finalDisposition,
      dispositionReason,
      note: 'INERT disposition index only; no fake review approval, rights clearance, or live runtime promotion is claimed.',
    });
  }
}

if (new Set(stars).size !== 30 || cells.length !== 360) {
  throw new Error(`Unexpected campaign scope: stars=${new Set(stars).size}, cells=${cells.length}`);
}
const dispositionTotal = Object.values(dispositionCounts).reduce((a, b) => a + b, 0);
if (dispositionTotal !== 360) {
  throw new Error(`Disposition summary sum ${dispositionTotal} !== 360`);
}

const doc = {
  schema: 'b3.supporting-thirty-campaign-matrix/1',
  status: 'COMPLETE_360_CELL_DISPOSITION_INERT',
  campaignOwnership: 'Antigravity Anti 2 Supporting Knowledge',
  publication: 'WITHHELD_INERT_PREPARATION_ONLY',
  stars,
  palaces,
  inputs: Object.fromEntries(Object.entries(paths).map(([key, relPath]) => [key, { path: relPath, lfSha256: sha256Lf(relPath) }])),
  newPreparedBatches: newBatchSummaries,
  dispositionSummary: {
    totalCells: 360,
    totalPreparedAcrossCampaign: {
      priorWave5Wave6Cohorts: 105,
      priorWave5Wave6Cells: 100,
      priorBatchOQ1bUnits: 2,
      priorBatchOQ1bCells: 2,
      newCampaignBatchesP1ToP4Units: 23,
      newCampaignBatchesP1ToP4Cells: 23,
      totalInertPreparedUnitsAcross125Cells: 130,
      totalPreparedOrReleasedDistinctCells: 133,
    },
    byFinalDisposition: dispositionCounts,
  },
  cells,
};

const result = `${JSON.stringify(doc, null, 2)}\n`;
if (process.argv[2] === '--write') {
  writeFileSync(out, result, 'utf8');
  console.log(`Wrote 360-cell matrix (${Object.entries(dispositionCounts).map(([k, v]) => `${k}=${v}`).join(', ')})`);
} else if (process.argv[2] === '--check') {
  const existing = readFileSync(out, 'utf8');
  if (existing.includes('\r')) throw new Error('CRLF detected in matrix.json');
  if (existing !== result) throw new Error('Matrix or its source data changed');
  console.log(`Verified ${stars.length} stars, ${cells.length} cells, and ${newBatchMap.size} new P1-P4 campaign cells (sum=${dispositionTotal})`);
} else {
  throw new Error('Usage: node build-matrix.mjs --write|--check');
}
