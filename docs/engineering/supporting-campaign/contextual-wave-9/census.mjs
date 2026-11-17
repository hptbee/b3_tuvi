#!/usr/bin/env node
// Cross-source-family 948-cell operational census for Supporting Stars (Wave 2..Wave 9 + V3 release/ledger).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const json = p => JSON.parse(read(p));

const w8Census = json('docs/engineering/supporting-campaign/contextual-wave-8/census-wave8.generated.json');
const w9Cells = json('docs/knowledge/research/phutinh-sources-wave9/cells.generated.json');
const w9Map = new Map(w9Cells.cells.map(c => [c.cell, c]));

const cells = w8Census.cells.map(c => {
  const w9 = w9Map.get(c.cell) ?? null;
  if (!w9) return { ...c, wave9Status: null };
  return {
    ...c,
    wave9Status: w9.wave9Status,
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
  schema: 'b3.supporting-wave9-census/1',
  totalCells: cells.length,
  noSourceCells: cells.length - counts.SOURCE_RESEARCHED,
  remainingTo350Target: Math.max(0, 350 - counts.SOURCE_RESEARCHED),
  remainingTo500Target: 500 - counts.SOURCE_RESEARCHED,
  registeredCells: w8Census.registeredCells,
  releasedUnits: w8Census.releasedUnits,
  withheldUnits: w8Census.withheldUnits,
  wave9AddedResearched: w9Cells.count,
  counts,
  cells
};

const md = `# Supporting Stars Wave 9 — 948-Cell Operational Census

- **Total cells:** ${out.totalCells}
- **\`SOURCE_RESEARCHED\`:** ${counts.SOURCE_RESEARCHED} (Wave 8: ${w8Census.counts.SOURCE_RESEARCHED} + Wave 9: +${w9Cells.count})
- **\`NO_SOURCE\`:** ${out.noSourceCells}
- **Remaining gap to 350/948 target:** ${out.remainingTo350Target} cells (to 500/948: ${out.remainingTo500Target} cells)
- **\`SOURCE_READY\` (unregistered):** ${counts.SOURCE_READY}
- **\`BLOCKED_WITH_EVIDENCE\`:** ${counts.BLOCKED_WITH_EVIDENCE}
- **Registered cells:** ${out.registeredCells}/948 (**${out.releasedUnits} RELEASED** in **${counts.RELEASED}** cells, **${out.withheldUnits} WITHHELD** in **${counts.REGISTERED_WITHHELD}** cells)
`;

const jsonOut = JSON.stringify(out, null, 2) + '\n';
const jsonPath = path.join(DIR, 'census-wave9.generated.json');
const mdPath = path.join(DIR, 'COVERAGE_REPORT.md');

if (process.argv.includes('--write')) {
  fs.writeFileSync(jsonPath, jsonOut);
  fs.writeFileSync(mdPath, md);
  console.log('Wrote Wave 9 census:', counts);
} else if (process.argv.includes('--check')) {
  if (fs.readFileSync(jsonPath, 'utf8').replaceAll('\r\n', '\n') !== jsonOut || fs.readFileSync(mdPath, 'utf8').replaceAll('\r\n', '\n') !== md) {
    console.error('Wave 9 census is stale');
    process.exit(1);
  }
  console.log('OK Wave 9 census:', counts);
}
