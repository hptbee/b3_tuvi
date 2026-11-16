#!/usr/bin/env node
// Cross-source-family 948-cell operational census for Supporting Stars (Wave 2 + Wave 3 + Wave 4 + P0 Amendment + V3 release/ledger).
// Read-only reporting tool; grants no publication or runtime authority.
// Usage: node docs/engineering/supporting-campaign/contextual-wave-4/census.mjs [--write | --check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const json = p => JSON.parse(read(p));

const w3Census = json('docs/engineering/supporting-campaign/contextual-wave-3/census-wave3.generated.json');
const w4Cells = json('docs/knowledge/research/phutinh-sources-wave4/cells.generated.json');
const w4Amend = json('docs/knowledge/research/phutinh-sources-wave4-amendment/amendments.authored.json');
const w4Prepared = json('docs/engineering/release-preparation/supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json');

const retractedSet = new Set(w4Amend.retractedRecords.map(r => r.cell));
const w4Map = new Map(w4Cells.cells.filter(c => !retractedSet.has(c.cell)).map(c => [c.cell, c]));
const w4PrepSet = new Set((w4Prepared.cohorts || []).map(c => `${c.starId}:${c.palace}`));

const cells = w3Census.cells.map(c => {
  const w4 = w4Map.get(c.cell) ?? null;
  if (!w4) {
    return {
      ...c,
      wave4Status: retractedSet.has(c.cell) ? 'RETRACTED_WRONG_STAR_SUBJECT' : null,
      flags: { ...c.flags, WAVE4_PREPARED: w4PrepSet.has(c.cell) }
    };
  }
  const isReady = w4.wave4Status === 'SOURCE_READY_WIKISOURCE';
  const isBlocked = w4.wave4Status === 'BLOCKED_WITH_EVIDENCE';
  return {
    ...c,
    wave4Status: w4.wave4Status,
    flags: {
      ...c.flags,
      SOURCE_RESEARCHED: true,
      SOURCE_READY: c.flags.SOURCE_READY || isReady,
      BLOCKED_WITH_EVIDENCE: c.flags.BLOCKED_WITH_EVIDENCE || isBlocked,
      WAVE4_PREPARED: w4PrepSet.has(c.cell)
    }
  };
});

const counts = {};
for (const k of ['SOURCE_RESEARCHED', 'SOURCE_READY', 'AUTHORED', 'REGISTERED_WITHHELD', 'REVIEW_PENDING', 'REVIEW_REJECTED', 'REVIEW_APPROVED', 'RELEASED', 'RUNTIME_AUTHORIZED', 'CHART_WITNESSED', 'BLOCKED_WITH_EVIDENCE', 'WAVE4_PREPARED']) {
  counts[k] = cells.filter(c => c.flags[k]).length;
}

const out = {
  schema: 'b3.supporting-wave4-census/1',
  totalCells: cells.length,
  noSourceCells: cells.length - counts.SOURCE_RESEARCHED,
  registeredCells: w3Census.registeredCells,
  releasedUnits: w3Census.releasedUnits,
  withheldUnits: w3Census.withheldUnits,
  wave4AddedResearched: w4Map.size,
  wave4Retracted: retractedSet.size,
  counts,
  cells
};

const md = `# Supporting Stars Wave 4 — 948-Cell Operational Census (Post-P0 Amendment)

- **Total cells:** ${out.totalCells}
- **\`SOURCE_RESEARCHED\`:** ${counts.SOURCE_RESEARCHED} (Wave 3: 208 + Wave 4 valid: +${w4Map.size}; ${retractedSet.size} \`co_than\` retracted by P0 amendment)
- **\`NO_SOURCE\`:** ${out.noSourceCells}
- **\`SOURCE_READY\` (unregistered):** ${counts.SOURCE_READY}
- **\`BLOCKED_WITH_EVIDENCE\`:** ${counts.BLOCKED_WITH_EVIDENCE}
- **Registered cells:** ${out.registeredCells}/948 (**${out.releasedUnits} RELEASED** in **${counts.RELEASED}** cells, **${out.withheldUnits} WITHHELD** in **${counts.REGISTERED_WITHHELD}** cells)
- **Wave 4 prepared cohorts (\`NOT_REGISTERED\`):** ${counts.WAVE4_PREPARED} (2 \`co_than\` quarantined)
`;

const jsonOut = JSON.stringify(out, null, 2) + '\n';
const jsonPath = path.join(DIR, 'census-wave4.generated.json');
const mdPath = path.join(DIR, 'COVERAGE_REPORT.md');

if (process.argv.includes('--write')) {
  fs.writeFileSync(jsonPath, jsonOut);
  fs.writeFileSync(mdPath, md);
  console.log('Wrote Wave 4 census:', counts);
} else if (process.argv.includes('--check')) {
  if (fs.readFileSync(jsonPath, 'utf8').replaceAll('\r\n', '\n') !== jsonOut || fs.readFileSync(mdPath, 'utf8').replaceAll('\r\n', '\n') !== md) {
    console.error('Wave 4 census is stale');
    process.exit(1);
  }
  console.log('OK Wave 4 census:', counts);
}
