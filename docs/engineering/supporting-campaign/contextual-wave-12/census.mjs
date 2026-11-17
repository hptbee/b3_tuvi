#!/usr/bin/env node
// Cross-source-family 948-cell operational census for Supporting Stars (Wave 12: +46 verified cells -> 464/948; preserves P0 retractions).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const json = (p) => JSON.parse(read(p));

const w11Census = json('docs/engineering/supporting-campaign/contextual-wave-11/census-wave11.generated.json');
const audit = json('docs/knowledge/research/phutinh-wave9-10-audit/audit-matrix.json');
const w12Cells = json('docs/knowledge/research/phutinh-sources-wave12/cells.generated.json');

const retractedSet = new Set(audit.summary.retractionsRequired);
const w12Map = new Map(w12Cells.cells.map((c) => [c.cell, c]));

const cells = w11Census.cells.map((c) => {
  if (retractedSet.has(c.cell)) {
    if (w12Map.has(c.cell)) {
      throw new Error(`Wave 12 cannot re-add P0 retracted cell: ${c.cell}`);
    }
    return {
      ...c,
      wave12Status: null,
      p0Retracted: true,
      p0AuditStatus: 'REQUIRES_HUMAN_ADJUDICATION',
      flags: {
        ...c.flags,
        SOURCE_RESEARCHED: false,
        BLOCKED_WITH_EVIDENCE: false,
      },
    };
  }
  const w12 = w12Map.get(c.cell) ?? null;
  if (!w12) {
    return { ...c, wave12Status: null };
  }
  if (c.flags.SOURCE_RESEARCHED) {
    throw new Error(`Wave 12 overlaps already-researched cell: ${c.cell}`);
  }
  return {
    ...c,
    wave12Status: w12.wave12Status,
    p0Retracted: false,
    flags: {
      ...c.flags,
      SOURCE_RESEARCHED: true,
      BLOCKED_WITH_EVIDENCE: true,
    },
  };
});

const counts = {};
for (const k of ['SOURCE_RESEARCHED', 'SOURCE_READY', 'AUTHORED', 'REGISTERED_WITHHELD', 'REVIEW_PENDING', 'REVIEW_REJECTED', 'REVIEW_APPROVED', 'RELEASED', 'RUNTIME_AUTHORIZED', 'CHART_WITNESSED', 'BLOCKED_WITH_EVIDENCE', 'WAVE4_PREPARED']) {
  counts[k] = cells.filter((c) => c.flags[k]).length;
}

const byStream = {};
for (const r of w12Cells.cells) {
  byStream[r.provenanceStream] = (byStream[r.provenanceStream] ?? 0) + 1;
}

const out = {
  schema: 'b3.supporting-wave12-census/1',
  totalCells: cells.length,
  noSourceCells: cells.length - counts.SOURCE_RESEARCHED,
  remainingTo500Target: 500 - counts.SOURCE_RESEARCHED,
  registeredCells: w11Census.registeredCells,
  releasedUnits: w11Census.releasedUnits,
  withheldUnits: w11Census.withheldUnits,
  wave11BaselineResearched: w11Census.counts.SOURCE_RESEARCHED,
  p0RetractedCount: retractedSet.size,
  p0RetractedCells: [...retractedSet],
  wave12AddedResearched: w12Cells.count,
  wave12ByStream: byStream,
  netDeltaFromWave11: w12Cells.count,
  counts,
  cells,
};

const md = `# Supporting Stars Wave 12 — 948-Cell Operational Census

- **Total cells:** ${out.totalCells}
- **\`SOURCE_RESEARCHED\`:** **${counts.SOURCE_RESEARCHED}/948** (Wave 11 \`${out.wave11BaselineResearched}\` + Wave 12 \`+${out.wave12AddedResearched}\` [\`A1_CH4_15: ${byStream.A1_CH4_15 ?? 0}\`, \`A2_CH4_19_23_PT3: ${byStream.A2_CH4_19_23_PT3 ?? 0}\`, \`A_CROSS_PALACE_SCAN: ${byStream.A_CROSS_PALACE_SCAN ?? 0}\`, \`B_CLASSICAL_AUDIT: ${byStream.B_CLASSICAL_AUDIT ?? 0}\`]; preserves \`-${out.p0RetractedCount}\` P0 retractions [\`hoa_cai:no_boc\`, \`hong_loan:no_boc\`])
- **\`NO_SOURCE\`:** ${out.noSourceCells}
- **Remaining gap to 500/948 target:** ${out.remainingTo500Target} cells
- **\`SOURCE_READY\` (unregistered):** ${counts.SOURCE_READY}
- **\`BLOCKED_WITH_EVIDENCE\`:** ${counts.BLOCKED_WITH_EVIDENCE} (Wave 11 \`304\` + Wave 12 \`+${out.wave12AddedResearched}\`)
- **Registered cells:** ${out.registeredCells}/948 (**${out.releasedUnits} RELEASED** in **${counts.RELEASED}** cells, **${out.withheldUnits} WITHHELD** in **${counts.REGISTERED_WITHHELD}** cells)
`;

const jsonOut = JSON.stringify(out, null, 2) + '\n';
const jsonPath = path.join(DIR, 'census-wave12.generated.json');
const mdPath = path.join(DIR, 'COVERAGE_REPORT.md');

if (process.argv.includes('--write')) {
  fs.writeFileSync(jsonPath, jsonOut);
  fs.writeFileSync(mdPath, md);
  console.log('Wrote Wave 12 census:', {
    SOURCE_RESEARCHED: counts.SOURCE_RESEARCHED,
    noSourceCells: out.noSourceCells,
    remainingTo500Target: out.remainingTo500Target,
    BLOCKED_WITH_EVIDENCE: counts.BLOCKED_WITH_EVIDENCE,
  });
} else if (process.argv.includes('--check')) {
  if (fs.readFileSync(jsonPath, 'utf8').replaceAll('\r\n', '\n') !== jsonOut || fs.readFileSync(mdPath, 'utf8').replaceAll('\r\n', '\n') !== md) {
    console.error('Wave 12 census is stale');
    process.exit(1);
  }
  console.log('OK Wave 12 census:', {
    SOURCE_RESEARCHED: counts.SOURCE_RESEARCHED,
    noSourceCells: out.noSourceCells,
    remainingTo500Target: out.remainingTo500Target,
    BLOCKED_WITH_EVIDENCE: counts.BLOCKED_WITH_EVIDENCE,
  });
} else {
  console.error('Pass --write or --check');
  process.exit(1);
}
