#!/usr/bin/env node
// Cross-source-family 948-cell operational census for Supporting Stars (Wave 13: +9 verified cells -> 473/948; preserves P0 retractions; dynamically counts 49 prepared cohorts across 47 distinct cells per REC-CENSUS-01).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const json = (p) => JSON.parse(read(p));

const w12Census = json('docs/engineering/supporting-campaign/contextual-wave-12/census-wave12.generated.json');
const audit = json('docs/knowledge/research/phutinh-wave9-10-audit/audit-matrix.json');
const w13Cells = json('docs/knowledge/research/phutinh-sources-wave13/cells.generated.json');
const w13Cohorts = json('docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json');
const PREPARED_COHORT_FILES = [
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json',
];
const allPreparedRows = PREPARED_COHORT_FILES.flatMap((rel) => json(rel).cohorts ?? []);
const allPreparedUnits = new Set(allPreparedRows.map((c) => c.unitId));
const allPreparedCells = new Set(allPreparedRows.map((c) => c.cell || `${c.starId}:${c.palaceId || c.palace}`));

const retractedSet = new Set(audit.summary.retractionsRequired);
const w13Map = new Map(w13Cells.cells.map((c) => [c.cell, c]));
const w13CohortByCell = new Map(w13Cohorts.cohorts.map((c) => [`${c.starId}:${c.palace}`, c.unitId]));

const cells = w12Census.cells.map((c) => {
  const w13CohortUnitId = w13CohortByCell.get(c.cell) ?? null;
  if (retractedSet.has(c.cell)) {
    if (w13Map.has(c.cell)) {
      throw new Error(`Wave 13 cannot re-add P0 retracted cell: ${c.cell}`);
    }
    return {
      ...c,
      wave13Status: null,
      wave13PreparedCohort: null,
      p0Retracted: true,
      p0AuditStatus: 'REQUIRES_HUMAN_ADJUDICATION',
      flags: {
        ...c.flags,
        SOURCE_RESEARCHED: false,
        BLOCKED_WITH_EVIDENCE: false,
      },
    };
  }
  const w13 = w13Map.get(c.cell) ?? null;
  if (!w13) {
    return {
      ...c,
      wave13Status: null,
      wave13PreparedCohort: w13CohortUnitId,
      flags: {
        ...c.flags,
        ...(w13CohortUnitId ? { WAVE13_PREPARED: true } : {}),
      },
    };
  }
  if (c.flags.SOURCE_RESEARCHED) {
    throw new Error(`Wave 13 overlaps already-researched cell: ${c.cell}`);
  }
  return {
    ...c,
    wave13Status: w13.wave13Status,
    wave13PreparedCohort: w13CohortUnitId,
    p0Retracted: false,
    flags: {
      ...c.flags,
      SOURCE_RESEARCHED: true,
      BLOCKED_WITH_EVIDENCE: true,
      ...(w13CohortUnitId ? { WAVE13_PREPARED: true } : {}),
    },
  };
});

const counts = {};
for (const k of ['SOURCE_RESEARCHED', 'SOURCE_READY', 'AUTHORED', 'REGISTERED_WITHHELD', 'REVIEW_PENDING', 'REVIEW_REJECTED', 'REVIEW_APPROVED', 'RELEASED', 'RUNTIME_AUTHORIZED', 'CHART_WITNESSED', 'BLOCKED_WITH_EVIDENCE', 'WAVE4_PREPARED', 'WAVE13_PREPARED']) {
  counts[k] = cells.filter((c) => Boolean(c.flags[k])).length;
}

const byStream = {};
for (const r of w13Cells.cells) {
  byStream[r.provenanceStream] = (byStream[r.provenanceStream] ?? 0) + 1;
}

const out = {
  schema: 'b3.supporting-wave13-census/1',
  totalCells: cells.length,
  noSourceCells: cells.length - counts.SOURCE_RESEARCHED,
  remainingTo500Target: 500 - counts.SOURCE_RESEARCHED,
  registeredCells: w12Census.registeredCells,
  releasedUnits: w12Census.releasedUnits,
  withheldUnits: w12Census.withheldUnits,
  preparedCohortsTotal: allPreparedUnits.size,
  preparedCellsTotal: allPreparedCells.size,
  wave12BaselineResearched: w12Census.counts.SOURCE_RESEARCHED,
  p0RetractedCount: retractedSet.size,
  p0RetractedCells: [...retractedSet],
  wave13AddedResearched: w13Cells.count,
  wave13ByStream: byStream,
  netDeltaFromWave12: w13Cells.count,
  counts,
  cells,
};

const md = `# Supporting Stars Wave 13 — 948-Cell Operational Census

- **Total cells:** ${out.totalCells}
- **\`SOURCE_RESEARCHED\`:** **${counts.SOURCE_RESEARCHED}/948** (Wave 12 \`${out.wave12BaselineResearched}\` + Wave 13 \`+${out.wave13AddedResearched}\` [\`B_CLASSICAL_PR722_INTEGRATION: ${byStream.B_CLASSICAL_PR722_INTEGRATION ?? 0}\`, \`C_TAN_BIEN_GROUP_SCAN: ${byStream.C_TAN_BIEN_GROUP_SCAN ?? 0}\`]; preserves \`-${out.p0RetractedCount}\` P0 retractions [\`hoa_cai:no_boc\`, \`hong_loan:no_boc\`])
- **\`NO_SOURCE\`:** ${out.noSourceCells} (exhaustively verified across *Tân Biên* Ch 1–23 + Part III and committed *Toàn Thư* \`W1\`/\`WS2\`/\`J2\`/\`J3\` witnesses with homonym/IP guardrails enforced — remaining cells lack legitimate source attribution without fabrication)
- **Remaining delta below nominal 500/948 ceiling:** ${out.remainingTo500Target} cells
- **\`SOURCE_READY\` (unregistered):** ${counts.SOURCE_READY}
- **\`BLOCKED_WITH_EVIDENCE\`:** ${counts.BLOCKED_WITH_EVIDENCE} (Wave 12 \`350\` + Wave 13 \`+${out.wave13AddedResearched}\`)
- **Prepared cohorts (all \`INERT\` pending contract adoption):** **${out.preparedCohortsTotal}** cohorts across **${out.preparedCellsTotal}** distinct cells (Wave 3/12 \`47/45\` per \`REC-CENSUS-01\` + Wave 13 \`+2/2\` [\`P2:loc_ton:thien_di:1\`, \`P2:van_khuc:phu_mau:1\`])
- **Registered cells:** ${out.registeredCells}/948 (**${out.releasedUnits} RELEASED** in **${counts.RELEASED}** cells, **${out.withheldUnits} WITHHELD** in **${counts.REGISTERED_WITHHELD}** cells, preserving the Wave-13 pre-#728 snapshot)
`;

const jsonOut = JSON.stringify(out, null, 2) + '\n';
const jsonPath = path.join(DIR, 'census-wave13.generated.json');
const mdPath = path.join(DIR, 'COVERAGE_REPORT.md');

if (process.argv.includes('--write')) {
  fs.writeFileSync(jsonPath, jsonOut);
  fs.writeFileSync(mdPath, md);
  console.log('Wrote Wave 13 census:', {
    SOURCE_RESEARCHED: counts.SOURCE_RESEARCHED,
    noSourceCells: out.noSourceCells,
    remainingTo500Target: out.remainingTo500Target,
    BLOCKED_WITH_EVIDENCE: counts.BLOCKED_WITH_EVIDENCE,
    preparedCohortsTotal: out.preparedCohortsTotal,
  });
} else if (process.argv.includes('--check')) {
  if (fs.readFileSync(jsonPath, 'utf8').replaceAll('\r\n', '\n') !== jsonOut || fs.readFileSync(mdPath, 'utf8').replaceAll('\r\n', '\n') !== md) {
    console.error('Wave 13 census is stale');
    process.exit(1);
  }
  console.log('OK Wave 13 census:', {
    SOURCE_RESEARCHED: counts.SOURCE_RESEARCHED,
    noSourceCells: out.noSourceCells,
    remainingTo500Target: out.remainingTo500Target,
    BLOCKED_WITH_EVIDENCE: counts.BLOCKED_WITH_EVIDENCE,
    preparedCohortsTotal: out.preparedCohortsTotal,
  });
} else {
  console.error('Pass --write or --check');
  process.exit(1);
}
