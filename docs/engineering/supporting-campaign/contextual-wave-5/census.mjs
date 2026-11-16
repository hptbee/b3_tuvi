#!/usr/bin/env node
// Cross-source-family 948-cell operational census for Supporting Stars (Wave 2 + Wave 3 + Wave 4 + P0 Amendment + Wave 5 + V3 release/ledger).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const json = p => JSON.parse(read(p));

const w4Census = json('docs/engineering/supporting-campaign/contextual-wave-4/census-wave4.generated.json');
const w5Cells = json('docs/knowledge/research/phutinh-sources-wave5/cells.generated.json');
const w5Map = new Map(w5Cells.cells.map(c => [c.cell, c]));

const cells = w4Census.cells.map(c => {
  const w5 = w5Map.get(c.cell) ?? null;
  if (!w5) return { ...c, wave5Status: null };
  return {
    ...c,
    wave5Status: w5.wave5Status,
    flags: {
      ...c.flags,
      SOURCE_RESEARCHED: true,
      BLOCKED_WITH_EVIDENCE: true
    }
  };
});

const counts = {};
for (const k of ['SOURCE_RESEARCHED', 'SOURCE_READY', 'AUTHORED', 'REGISTERED_WITHHELD', 'REVIEW_PENDING', 'REVIEW_REJECTED', 'REVIEW_APPROVED', 'RELEASED', 'RUNTIME_AUTHORIZED', 'CHART_WITNESSED', 'BLOCKED_WITH_EVIDENCE', 'WAVE4_PREPARED']) {
  counts[k] = cells.filter(c => c.flags[k]).length;
}

const out = {
  schema: 'b3.supporting-wave5-census/1',
  totalCells: cells.length,
  noSourceCells: cells.length - counts.SOURCE_RESEARCHED,
  remainingTo500Target: 500 - counts.SOURCE_RESEARCHED,
  registeredCells: w4Census.registeredCells,
  releasedUnits: w4Census.releasedUnits,
  withheldUnits: w4Census.withheldUnits,
  wave5AddedResearched: w5Cells.count,
  counts,
  cells
};

const md = `# Supporting Stars Wave 5 — 948-Cell Operational Census

- **Total cells:** ${out.totalCells}
- **\`SOURCE_RESEARCHED\`:** ${counts.SOURCE_RESEARCHED} (Wave 4 post-P0: 221 + Wave 5: +${w5Cells.count})
- **\`NO_SOURCE\`:** ${out.noSourceCells}
- **Remaining gap to 500/948 target:** ${out.remainingTo500Target} cells (blocked by missing local Tân Biên PDF under \`OD-SRC-TB-01\`, rights-uncertain external texts, and genuine absence of minor-star palace prose in Toàn Thư \`J2\`/\`J3\`/Wikisource)
- **\`SOURCE_READY\` (unregistered):** ${counts.SOURCE_READY}
- **\`BLOCKED_WITH_EVIDENCE\`:** ${counts.BLOCKED_WITH_EVIDENCE}
- **Registered cells:** ${out.registeredCells}/948 (**${out.releasedUnits} RELEASED** in **${counts.RELEASED}** cells, **${out.withheldUnits} WITHHELD** in **${counts.REGISTERED_WITHHELD}** cells)
`;

const jsonOut = JSON.stringify(out, null, 2) + '\n';
const jsonPath = path.join(DIR, 'census-wave5.generated.json');
const mdPath = path.join(DIR, 'COVERAGE_REPORT.md');

if (process.argv.includes('--write')) {
  fs.writeFileSync(jsonPath, jsonOut);
  fs.writeFileSync(mdPath, md);
  console.log('Wrote Wave 5 census:', counts);
} else if (process.argv.includes('--check')) {
  if (fs.readFileSync(jsonPath, 'utf8').replaceAll('\r\n', '\n') !== jsonOut || fs.readFileSync(mdPath, 'utf8').replaceAll('\r\n', '\n') !== md) {
    console.error('Wave 5 census is stale');
    process.exit(1);
  }
  console.log('OK Wave 5 census:', counts);
}
