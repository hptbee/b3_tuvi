#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const sha = (x) => crypto.createHash('sha256').update(x).digest('hex');

const authoredText = fs.readFileSync(path.join(DIR, 'sources.authored.json'), 'utf8');
if (!/^[\x09\x0a\x0d\x20-\x7e]+$/.test(authoredText)) {
  throw new Error('OD-SRC-TB-01 violation: non-ASCII characters in Wave 14 source manifest');
}
const authored = JSON.parse(authoredText);
const w13Census = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-13/census-wave13.generated.json'));
const w13Map = new Map(w13Census.cells.map((c) => [c.cell, c]));
const audit = JSON.parse(read('docs/knowledge/research/phutinh-wave9-10-audit/audit-matrix.json'));
const retracted = new Set(audit.summary.retractionsRequired);

if ((authored.records ?? []).length !== 0) {
  throw new Error(`Wave 14 expects 0 net new SOURCE_RESEARCHED records, found ${authored.records.length}`);
}

const w13NoSource = w13Census.cells.filter((c) => !c.flags.SOURCE_RESEARCHED).map((c) => c.cell).sort();
const seen = new Set();
const exhaustedCells = authored.exhaustedNoSourceCells.map((entry) => {
  if (seen.has(entry.cell)) throw new Error(`Duplicate exhausted Wave 14 cell: ${entry.cell}`);
  seen.add(entry.cell);
  const base = w13Map.get(entry.cell);
  if (!base) throw new Error(`Unknown catalog cell: ${entry.cell}`);
  if (base.flags.SOURCE_RESEARCHED) throw new Error(`Overlap with Wave 13 SOURCE_RESEARCHED: ${entry.cell}`);
  return {
    ...entry,
    p0Retracted: retracted.has(entry.cell),
    recordSha256: sha(`${entry.cell}:${entry.pool}:${entry.status}:${entry.p0Retracted}`),
  };
});

if (JSON.stringify(exhaustedCells.map((c) => c.cell).sort()) !== JSON.stringify(w13NoSource)) {
  throw new Error('Wave 14 exhaustedNoSourceCells does not match exact Wave 13 475 NO_SOURCE set');
}

const out = {
  schema: 'b3.phutinh-wave14-cells/1',
  count: 0,
  exhaustedNoSourceCount: exhaustedCells.length,
  p0RetractedPreserved: exhaustedCells.filter((c) => c.p0Retracted).length,
  s1NearMissesCount: authored.s1NearMisses.length,
  s2TrapDisproofsCount: authored.s2TrapDisproofs.length,
  s3ClassicalSpansCount: authored.s3ClassicalSpans.length,
  cells: [],
  exhaustedCells,
};
const outText = JSON.stringify(out, null, 2) + '\n';
if (!/^[\x09\x0a\x0d\x20-\x7e]+$/.test(outText)) {
  throw new Error('OD-SRC-TB-01 violation: non-ASCII characters in Wave 14 cells.generated.json');
}
const outPath = path.join(DIR, 'cells.generated.json');

if (process.argv.includes('--write')) {
  fs.writeFileSync(outPath, outText);
  console.log('Wrote Wave 14 cells:', { newAdded: out.count, exhaustedNoSourceCount: out.exhaustedNoSourceCount });
} else if (process.argv.includes('--check')) {
  if (fs.readFileSync(outPath, 'utf8').replaceAll('\r\n', '\n') !== outText) {
    console.error('Wave 14 cells.generated.json is stale');
    process.exit(1);
  }
  console.log('OK Wave 14 cells:', { newAdded: out.count, exhaustedNoSourceCount: out.exhaustedNoSourceCount });
} else {
  console.error('Pass --write or --check');
  process.exit(1);
}
