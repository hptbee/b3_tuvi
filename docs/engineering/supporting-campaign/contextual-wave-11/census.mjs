#!/usr/bin/env node
// Cross-source-family 948-cell operational census for Supporting Stars (Wave 11 + P0 Wave 9-10 audit retraction).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const json = (p) => JSON.parse(read(p));

const w10Census = json('docs/engineering/supporting-campaign/contextual-wave-10/census-wave10.generated.json');
const audit = json('docs/knowledge/research/phutinh-wave9-10-audit/audit-matrix.json');
const w11Cells = json('docs/knowledge/research/phutinh-sources-wave11/cells.generated.json');

const retractedSet = new Set(audit.summary.retractionsRequired);
const w11Map = new Map(w11Cells.cells.map((c) => [c.cell, c]));

const cells = w10Census.cells.map((c) => {
  if (retractedSet.has(c.cell)) {
    return {
      ...c,
      wave10Status: 'RETRACTED_BY_P0_AUDIT',
      wave11Status: null,
      p0Retracted: true,
      p0AuditStatus: 'REQUIRES_HUMAN_ADJUDICATION',
      flags: {
        ...c.flags,
        SOURCE_RESEARCHED: false,
        BLOCKED_WITH_EVIDENCE: false,
      },
    };
  }
  const w11 = w11Map.get(c.cell) ?? null;
  if (!w11) return { ...c, wave11Status: null, p0Retracted: false };
  return {
    ...c,
    wave11Status: w11.wave11Status,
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

const out = {
  schema: 'b3.supporting-wave11-census/1',
  totalCells: cells.length,
  noSourceCells: cells.length - counts.SOURCE_RESEARCHED,
  remainingTo500Target: 500 - counts.SOURCE_RESEARCHED,
  registeredCells: w10Census.registeredCells,
  releasedUnits: w10Census.releasedUnits,
  withheldUnits: w10Census.withheldUnits,
  wave10BaselineResearched: w10Census.counts.SOURCE_RESEARCHED,
  p0RetractedCount: retractedSet.size,
  p0RetractedCells: [...retractedSet],
  wave11AddedResearched: w11Cells.count,
  netDeltaFromWave10: w11Cells.count - retractedSet.size,
  counts,
  cells,
};

const md = `# Supporting Stars Wave 11 — 948-Cell Operational Census

- **Total cells:** ${out.totalCells}
- **\`SOURCE_RESEARCHED\`:** **${counts.SOURCE_RESEARCHED}/948** (Wave 10 \`${out.wave10BaselineResearched}\` - P0 audit retraction \`${out.p0RetractedCount}\` [\`hoa_cai:no_boc\`, \`hong_loan:no_boc\`] + Wave 11 \`+${out.wave11AddedResearched}\`; net \`+${out.netDeltaFromWave10}\`)
- **\`NO_SOURCE\`:** ${out.noSourceCells}
- **Remaining gap to 500/948 target:** ${out.remainingTo500Target} cells
- **\`SOURCE_READY\` (unregistered):** ${counts.SOURCE_READY}
- **\`BLOCKED_WITH_EVIDENCE\`:** ${counts.BLOCKED_WITH_EVIDENCE}
- **Registered cells:** ${out.registeredCells}/948 (**${out.releasedUnits} RELEASED** in **${counts.RELEASED}** cells, **${out.withheldUnits} WITHHELD** in **${counts.REGISTERED_WITHHELD}** cells)
`;

const jsonOut = JSON.stringify(out, null, 2) + '\n';
const jsonPath = path.join(DIR, 'census-wave11.generated.json');
const mdPath = path.join(DIR, 'COVERAGE_REPORT.md');

if (process.argv.includes('--write')) {
  fs.writeFileSync(jsonPath, jsonOut);
  fs.writeFileSync(mdPath, md);
  console.log('Wrote Wave 11 census:', {
    SOURCE_RESEARCHED: counts.SOURCE_RESEARCHED,
    noSourceCells: out.noSourceCells,
    remainingTo500Target: out.remainingTo500Target,
    BLOCKED_WITH_EVIDENCE: counts.BLOCKED_WITH_EVIDENCE,
  });
} else if (process.argv.includes('--check')) {
  if (fs.readFileSync(jsonPath, 'utf8').replaceAll('\r\n', '\n') !== jsonOut || fs.readFileSync(mdPath, 'utf8').replaceAll('\r\n', '\n') !== md) {
    console.error('Wave 11 census is stale');
    process.exit(1);
  }
  console.log('OK Wave 11 census:', {
    SOURCE_RESEARCHED: counts.SOURCE_RESEARCHED,
    noSourceCells: out.noSourceCells,
    remainingTo500Target: out.remainingTo500Target,
    BLOCKED_WITH_EVIDENCE: counts.BLOCKED_WITH_EVIDENCE,
  });
}
