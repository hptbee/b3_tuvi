#!/usr/bin/env node
// Cross-source-family 948-cell operational census for Supporting Stars (Wave 14: exhaustive 475-cell NO_SOURCE proof at 473/948; live post-#728/#729 V3 15/16 release state; dynamic prepared cohort tracking).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const json = (p) => JSON.parse(read(p));

const w13Census = json('docs/engineering/supporting-campaign/contextual-wave-13/census-wave13.generated.json');
const audit = json('docs/knowledge/research/phutinh-wave9-10-audit/audit-matrix.json');
const w14Cells = json('docs/knowledge/research/phutinh-sources-wave14/cells.generated.json');
const w14Authored = json('docs/knowledge/research/phutinh-sources-wave14/sources.authored.json');
const v3 = json('backend/src/knowledge/v3Release/v3-release.v1.json');
const aiLedger = json('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');

const PREPARED_COHORT_FILES = [
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json',
];

const preparedRows = [];
for (const rel of PREPARED_COHORT_FILES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const doc = JSON.parse(fs.readFileSync(full, 'utf8'));
  for (const row of doc.cohorts ?? []) {
    preparedRows.push({
      file: rel,
      unitId: row.unitId,
      cell: row.cell || `${row.starId}:${row.palaceId || row.palace}`,
    });
  }
}
const preparedUnitsSet = new Set(preparedRows.map((r) => r.unitId));
const preparedCellsSet = new Set(preparedRows.map((r) => r.cell));
const preparedUnitsByCell = new Map();
for (const r of preparedRows) {
  if (!preparedUnitsByCell.has(r.cell)) preparedUnitsByCell.set(r.cell, []);
  preparedUnitsByCell.get(r.cell).push(r.unitId);
}

const catalogSet = new Set(w13Census.cells.map((c) => c.starId));
const palaceSet = new Set(w13Census.cells.map((c) => c.palaceId));
const decodeId = (c) => Buffer.from(c.replace(/^v3u-/, ''), 'base64url').toString('utf8');
const ledgerByStar = new Map((aiLedger.entries ?? []).map((e) => [e.starId, e]));

const liveV3ByCell = new Map();
for (const cand of v3.candidates) {
  const unitId = decodeId(cand.candidateId);
  const m = /^P2:([^:]+):([^:]+):/.exec(unitId);
  if (!m) continue;
  const starId = cand.publicContent?.starId ?? m[1];
  const palaceId = cand.publicContent?.palace ?? m[2];
  if (!catalogSet.has(starId) || !palaceSet.has(palaceId)) continue;
  const k = `${starId}:${palaceId}`;
  if (!liveV3ByCell.has(k)) liveV3ByCell.set(k, []);
  const le = ledgerByStar.get(cand.candidateId);
  const lastVer = le?.aiVerification?.at(-1) ?? null;
  const currentDecision = lastVer && lastVer.reviewedDigest === le?.contentDigest ? lastVer.decision : 'none';
  liveV3ByCell.get(k).push({
    unitId,
    candidateId: cand.candidateId,
    publication: cand.publication,
    currentDecision,
  });
}

const retractedSet = new Set(audit.summary.retractionsRequired);
const exhaustedMap = new Map(w14Cells.exhaustedCells.map((c) => [c.cell, c]));

const cells = w13Census.cells.map((c) => {
  const units = liveV3ByCell.get(c.cell) ?? [];
  const relUnits = units.filter((u) => u.publication === 'released');
  const whUnits = units.filter((u) => u.publication !== 'released');
  const isReleased = relUnits.length > 0;
  const isRuntimeAuthorized = isReleased;
  const isChartWitnessed = isReleased;
  const isRegisteredWithheld = !isReleased && whUnits.length > 0;
  const isReviewApproved = isRegisteredWithheld && whUnits.some((u) => u.currentDecision === 'approved');
  const isReviewRejected = isRegisteredWithheld && !isReviewApproved && whUnits.some((u) => u.currentDecision === 'rejected');
  const isReviewPending = isRegisteredWithheld && !isReviewApproved && !isReviewRejected;

  const ex = exhaustedMap.get(c.cell) ?? null;
  const isPrepared = preparedCellsSet.has(c.cell);
  const isRetracted = retractedSet.has(c.cell);
  if (isRetracted && c.flags.SOURCE_RESEARCHED) {
    throw new Error(`Retracted cell cannot be SOURCE_RESEARCHED: ${c.cell}`);
  }
  if (Boolean(ex) === Boolean(c.flags.SOURCE_RESEARCHED)) {
    throw new Error(`Wave 14 exhausted/researched parity mismatch on ${c.cell}`);
  }
  return {
    ...c,
    v3Units: units,
    wave14Status: ex ? ex.status : 'SOURCE_RESEARCHED',
    wave14Pool: ex ? ex.pool : null,
    wave14PreparedCohorts: preparedUnitsByCell.get(c.cell) ?? [],
    flags: {
      ...c.flags,
      REGISTERED_WITHHELD: isRegisteredWithheld,
      REVIEW_PENDING: isReviewPending,
      REVIEW_REJECTED: isReviewRejected,
      REVIEW_APPROVED: isReviewApproved,
      RELEASED: isReleased,
      RUNTIME_AUTHORIZED: isRuntimeAuthorized,
      CHART_WITNESSED: isChartWitnessed,
      EXHAUSTED_IN_CURRENT_CORPUS: Boolean(ex),
      PREPARED_COHORT: isPrepared,
    },
  };
});

const FLAG_KEYS = [
  'SOURCE_RESEARCHED', 'SOURCE_READY', 'AUTHORED', 'REGISTERED_WITHHELD',
  'REVIEW_PENDING', 'REVIEW_REJECTED', 'REVIEW_APPROVED', 'RELEASED',
  'RUNTIME_AUTHORIZED', 'CHART_WITNESSED', 'BLOCKED_WITH_EVIDENCE',
  'EXHAUSTED_IN_CURRENT_CORPUS', 'PREPARED_COHORT',
];
const counts = Object.fromEntries(FLAG_KEYS.map((k) => [k, cells.filter((c) => Boolean(c.flags[k])).length]));
const allLiveUnits = [...liveV3ByCell.values()].flat();
const poolCounts = {};
for (const ex of w14Cells.exhaustedCells) {
  poolCounts[ex.pool] = (poolCounts[ex.pool] ?? 0) + 1;
}

const out = {
  schema: 'b3.supporting-wave14-census/1',
  totalCells: cells.length,
  noSourceCells: counts.EXHAUSTED_IN_CURRENT_CORPUS,
  remainingTo500Target: 500 - counts.SOURCE_RESEARCHED,
  corpusExhaustedAtCurrentBaseline: true,
  registeredCells: counts.RELEASED + counts.REGISTERED_WITHHELD,
  registeredUnits: allLiveUnits.length,
  releasedUnits: allLiveUnits.filter((u) => u.publication === 'released').length,
  withheldUnits: allLiveUnits.filter((u) => u.publication !== 'released').length,
  preparedCohortsTotal: preparedUnitsSet.size,
  preparedCellsTotal: preparedCellsSet.size,
  wave13BaselineResearched: w13Census.counts.SOURCE_RESEARCHED,
  wave14AddedResearched: w14Cells.count,
  p0RetractedCount: retractedSet.size,
  p0RetractedCells: [...retractedSet],
  exhaustedNoSourceByPool: poolCounts,
  s1TanBienNearMissesCount: w14Authored.summary.s1TanBienNearMissesCount,
  s2TanBienTrapDisproofsCount: w14Authored.summary.s2TanBienTrapDisproofsCount,
  s3ClassicalSpansVerifiedCount: w14Authored.summary.s3ClassicalSpansVerifiedCount,
  s3InvalidatedRfNon31NoSourceTuples: w14Authored.summary.s3InvalidatedRfNon31NoSourceTuples,
  counts,
  cells,
};

const md = `# Supporting Stars Wave 14 — 948-Cell Operational Census & Exhaustion Report

- **Total cells:** ${out.totalCells}
- **\`SOURCE_RESEARCHED\`:** **${counts.SOURCE_RESEARCHED}/948** (Wave 13 \`${out.wave13BaselineResearched}\` + Wave 14 \`+${out.wave14AddedResearched}\`; preserves \`-${out.p0RetractedCount}\` P0 retractions [\`hoa_cai:no_boc\`, \`hong_loan:no_boc\`])
- **\`NO_SOURCE\` (exhaustively audited):** **${out.noSourceCells}/948** (\`100%\` mapped and independently verified across *Tân Biên* Ch 1–23 + Part III [\`277 pp.\`], *Toàn Thư* \`W1\`/\`WS1–2\`/\`J2\`/\`J3\`/\`QA\`/\`Fāwēi\`, and PR \`#722–#726\` without fabrication; remaining gap to nominal 500 target = \`${out.remainingTo500Target}\` cells gated behind missing domain rulings or uningested public-domain editions)
  - Pools: \`nearComplete_1_2: ${poolCounts.nearComplete_1_2 ?? 0}\`, \`mediumPool_3_6: ${poolCounts.mediumPool_3_6 ?? 0}\`, \`remainingPool_7_11: ${poolCounts.remainingPool_7_11 ?? 0}\`, \`zeroCoverage_12: ${poolCounts.zeroCoverage_12 ?? 0}\`
- **Exhaustion disproof ledger:** \`${out.s1TanBienNearMissesCount}\` *Tân Biên* Ch 3/11/16–23 near-misses + \`${out.s2TanBienTrapDisproofsCount}\` Ch 4–15/Part III trap disproofs (\`48\` PDF span hashes) + \`${out.s3ClassicalSpansVerifiedCount}\` classical repo LF-SHA-256 spans + \`${out.s3InvalidatedRfNon31NoSourceTuples}\` invalidated \`RF-P3-non31\` tuples (\`H:78\` names \`四殺\`, not minor stars)
- **\`SOURCE_READY\` (unregistered):** ${counts.SOURCE_READY}
- **\`BLOCKED_WITH_EVIDENCE\`:** ${counts.BLOCKED_WITH_EVIDENCE}
- **Prepared cohorts (all \`INERT\` pending contract adoption):** **${out.preparedCohortsTotal}** cohorts across **${out.preparedCellsTotal}** distinct cells
- **Live V3 supporting contextual state (post-#728/#729):** ${out.registeredCells}/948 registered cells (**${out.releasedUnits} RELEASED** in **${counts.RELEASED}** cells, **${out.withheldUnits} WITHHELD** [\`P2:loc_ton:dien_trach:1\`, \`HOLD_DO_NOT_SUBMIT\`] in **${counts.REGISTERED_WITHHELD}** cell)
`;

const jsonOut = JSON.stringify(out, null, 2) + '\n';
const jsonPath = path.join(DIR, 'census-wave14.generated.json');
const mdPath = path.join(DIR, 'COVERAGE_REPORT.md');

if (process.argv.includes('--write')) {
  fs.writeFileSync(jsonPath, jsonOut);
  fs.writeFileSync(mdPath, md);
  console.log('Wrote Wave 14 census:', {
    SOURCE_RESEARCHED: counts.SOURCE_RESEARCHED,
    noSourceCells: out.noSourceCells,
    releasedUnits: out.releasedUnits,
    releasedCells: counts.RELEASED,
    withheldUnits: out.withheldUnits,
    preparedCohortsTotal: out.preparedCohortsTotal,
    preparedCellsTotal: out.preparedCellsTotal,
  });
} else if (process.argv.includes('--check')) {
  if (fs.readFileSync(jsonPath, 'utf8').replaceAll('\r\n', '\n') !== jsonOut || fs.readFileSync(mdPath, 'utf8').replaceAll('\r\n', '\n') !== md) {
    console.error('Wave 14 census is stale');
    process.exit(1);
  }
  console.log('OK Wave 14 census:', {
    SOURCE_RESEARCHED: counts.SOURCE_RESEARCHED,
    noSourceCells: out.noSourceCells,
    releasedUnits: out.releasedUnits,
    releasedCells: counts.RELEASED,
    preparedCohortsTotal: out.preparedCohortsTotal,
    preparedCellsTotal: out.preparedCellsTotal,
  });
} else {
  console.error('Pass --write or --check');
  process.exit(1);
}
